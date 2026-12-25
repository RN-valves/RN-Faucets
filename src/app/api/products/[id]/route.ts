import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { requireAdminAuth, escapeRegex } from "@/lib/security";
import { getOrSetCache } from "@/lib/redis";
import { invalidateCatalogueAndHeaderCache } from "@/lib/catalogueData";
import { buildProductSlug } from "@/lib/productUrl";

function buildProductFilter(rawId: string) {
  const id = decodeURIComponent(rawId).trim();
  const filterList: any[] = [
    { id },
    { code: id },
    { skuCode: id },
    { urlKey: id },
    { slug: id },
    { code: new RegExp(`^${escapeRegex(id)}$`, "i") },
    { skuCode: new RegExp(`^${escapeRegex(id)}$`, "i") },
    { urlKey: new RegExp(`^${escapeRegex(id)}$`, "i") },
    { slug: new RegExp(`^${escapeRegex(id)}$`, "i") },
  ];

  // If the incoming slug is a SEO product URL like "bib-cock-foam-flow-with-flange-rng2019a32",
  // also extract the trailing SKU token ("rng2019a32") so it matches even if urlKey was modified
  const lastHyphenIdx = id.lastIndexOf("-");
  if (lastHyphenIdx > 0 && lastHyphenIdx < id.length - 3) {
    const trailingToken = id.slice(lastHyphenIdx + 1).trim();
    if (/^[a-z0-9]{5,20}$/i.test(trailingToken) && /\d/.test(trailingToken)) {
      const tokenRegex = new RegExp(`^${escapeRegex(trailingToken)}$`, "i");
      filterList.push(
        { code: tokenRegex },
        { skuCode: tokenRegex },
        { id: trailingToken }
      );
    }
  }

  if (!isNaN(Number(id))) {
    filterList.push({ id: Number(id) });
  }
  if (mongoose.isValidObjectId(id) && id.length === 24) {
    filterList.push({ _id: new mongoose.Types.ObjectId(id) });
  }
  return { $or: filterList };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const isAdminQuery =
      searchParams.get("admin") === "true" || searchParams.get("all") === "true";
    const adminSession = isAdminQuery ? await requireAdminAuth(request) : null;

    // Fast path for public traffic: serve from L1 In-Memory / L2 Redis with stampede protection
    if (!adminSession) {
      const normalizedKey = decodeURIComponent(id).trim().toLowerCase();
      const cacheKey = `rn:catalogue:product-detail:v5:${normalizedKey}`;
      const { data, cacheStatus } = await getOrSetCache(
        cacheKey,
        300,
        async () => {
          await connectDB();
          const filter = buildProductFilter(id);
          let product: any = await Product.findOne(filter).lean();
          if (!product && !isNaN(Number(id))) {
            product = await Product.collection.findOne({
              $or: [
                { id: Number(id) },
                { id: String(id).trim() },
                { idNumeric: Number(id) },
              ],
            });
          }
          if (!product) return { __notFound: true, error: "Product not found" };

          const prodStatus = String(product.status || "").toLowerCase();
          if (
            product.isVisibleWebsite === false ||
            prodStatus === "inactive" ||
            prodStatus === "discontinued"
          ) {
            return { __notFound: true, error: "Product is not available" };
          }

          const Subcategory = (await import("@/models/Subcategory")).default;
          const Category = (await import("@/models/Category")).default;

          if (product.subcategoryId || product.subcategoryName) {
            const subConds: any[] = [];
            if (product.subcategoryId) subConds.push({ id: String(product.subcategoryId) });
            if (product.subcategoryName) {
              subConds.push({
                name: new RegExp(`^${escapeRegex(String(product.subcategoryName).trim())}$`, "i"),
              });
            }
            const subDoc: any = await Subcategory.findOne({ $or: subConds })
              .select("status isVisibleWebsite")
              .lean();
            if (
              subDoc &&
              (subDoc.isVisibleWebsite === false ||
                String(subDoc.status || "").toLowerCase() === "inactive")
            ) {
              return { __notFound: true, error: "Product subcategory is not available" };
            }
          }

          if (product.category) {
            const catDoc: any = await Category.findOne({
              $or: [
                { name: new RegExp(`^${escapeRegex(String(product.category).trim())}$`, "i") },
                { slug: String(product.category).trim().toLowerCase() },
              ],
            })
              .select("status isVisibleWebsite")
              .lean();
            if (
              catDoc &&
              (catDoc.isVisibleWebsite === false ||
                String(catDoc.status || "").toLowerCase() === "inactive")
            ) {
              return { __notFound: true, error: "Product category is not available" };
            }
          }

          return product;
        },
        120
      );

      if (!data || (data as any).__notFound) {
        return NextResponse.json(
          { error: (data as any)?.error || "Product not found" },
          { status: 404, headers: { "X-Cache": cacheStatus } }
        );
      }

      return NextResponse.json(data, {
        headers: {
          "X-Cache": cacheStatus,
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      });
    }

    await connectDB();
    const filter = buildProductFilter(id);
    let product: any = await Product.findOne(filter).lean();
    if (!product && !isNaN(Number(id))) {
      product = await Product.collection.findOne({
        $or: [
          { id: Number(id) },
          { id: String(id).trim() },
          { idNumeric: Number(id) },
        ],
      });
    }

    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    return NextResponse.json(product);
  } catch (error: any) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required to update products." },
        { status: 401 }
      );
    }

    await connectDB();
    const { id } = await params;
    const body = await request.json();

    // Prevent modifying immutable fields
    delete (body as any)._id;
    delete (body as any).__v;
    delete (body as any).createdAt;
    delete (body as any).updatedAt;

    // Sanitize numeric fields to prevent MongoDB CastError on NaN
    const numFields = [
      "price",
      "originalPrice",
      "inMrp",
      "inSelling",
      "inV1Mrp",
      "othMrp",
      "othSelling",
      "othV1Mrp",
      "stock",
      "stockPcs",
      "moq",
      "ctnPcs",
      "midCtnPcs",
      "innerPcs",
      "productLength",
      "productBreadth",
      "productHeight",
      "onlyProductWtGm",
      "residentialWarranty",
      "commercialWarranty",
    ];
    for (const f of numFields) {
      if (body[f] !== undefined) {
        const val = Number(body[f]);
        body[f] = isNaN(val) ? 0 : val;
      }
    }

    // Safeguard: Ensure inSelling/inMrp/price are synchronized if any positive price exists
    if ((!body.inSelling || body.inSelling <= 0) && ((body.price && body.price > 0) || (body.inMrp && body.inMrp > 0))) {
      body.inSelling = (body.price && body.price > 0) ? body.price : body.inMrp;
    }
    if ((!body.inMrp || body.inMrp <= 0) && ((body.price && body.price > 0) || (body.inSelling && body.inSelling > 0))) {
      body.inMrp = (body.price && body.price > 0) ? body.price : body.inSelling;
    }

    // If admin explicitly turns on Website Visibility (isVisibleWebsite = true),
    // ensure an old "Inactive" status is automatically promoted to "In Stock" so the product appears on the website
    if (body.isVisibleWebsite === true) {
      const currentStatusLower = String(body.status || "").toLowerCase();
      if (!body.status || currentStatusLower === "inactive") {
        body.status = "In Stock";
      }
    }
    if ((!body.price || body.price <= 0) && ((body.inSelling && body.inSelling > 0) || (body.inMrp && body.inMrp > 0))) {
      body.price = (body.inSelling && body.inSelling > 0) ? body.inSelling : body.inMrp;
    }

    // Synchronize stock and stockPcs fields
    if (typeof body.stock === "number") {
      body.stockPcs = body.stock;
    } else if (typeof body.stockPcs === "number") {
      body.stock = body.stockPcs;
    }

    // Synchronize status with stock values if not explicitly provided
    if (body.status === "Out of Stock") {
      body.status = "Out of Stock";
    } else if (body.status === "In Stock") {
      body.status = "In Stock";
      if (typeof body.stock === "number" && body.stock <= 0) {
        body.stock = 50;
        body.stockPcs = 50;
      }
    } else if (body.stock !== undefined && !body.status) {
      body.status = body.stock > 0 ? "In Stock" : "Out of Stock";
    }

    const filter = buildProductFilter(id);
    const currentProd = await Product.findOne(filter).select("_id id name code skuCode urlKey gallery").lean();
    if (!currentProd) {
      return NextResponse.json({ error: `Product not found with identifier: ${id}` }, { status: 404 });
    }

    // Normalize code / skuCode (strip any spaces) and reject duplicates
    if (body.code !== undefined || body.skuCode !== undefined) {
      const cleanCode = String(body.code || body.skuCode || "")
        .replace(/\s+/g, "")
        .toUpperCase();
      if (cleanCode) {
        body.code = cleanCode;
        body.skuCode = body.skuCode
          ? String(body.skuCode).replace(/\s+/g, "").toUpperCase()
          : cleanCode;

        const dupRegex = new RegExp(`^\\s*${escapeRegex(cleanCode)}\\s*$`, "i");
        const conflict = await Product.findOne({
          _id: { $ne: (currentProd as any)._id },
          $or: [{ code: dupRegex }, { skuCode: dupRegex }],
        })
          .select("_id id code name")
          .lean();

        if (conflict) {
          return NextResponse.json(
            {
              error: `SKU / Code "${cleanCode}" is already used by product "${(conflict as any).name}" (ID: ${(conflict as any).id}). Duplicate SKU codes are not allowed.`,
            },
            { status: 409 }
          );
        }
      }
    }

    // Ensure urlKey stays clean, lowercase, hyphenated SEO slug
    if (body.urlKey !== undefined) {
      const trimmedKey = String(body.urlKey || "").trim();
      body.urlKey = buildProductSlug({
        urlKey: trimmedKey || undefined,
        name: body.name || (currentProd as any).name,
        code: body.code || (currentProd as any).code,
        skuCode: body.skuCode || (currentProd as any).skuCode,
        id: (currentProd as any).id,
      });
    } else if (!(currentProd as any).urlKey) {
      body.urlKey = buildProductSlug({
        name: body.name || (currentProd as any).name,
        code: body.code || (currentProd as any).code,
        skuCode: body.skuCode || (currentProd as any).skuCode,
        id: (currentProd as any).id,
      });
    }

    // If admin updates main image without passing a custom gallery array, sync gallery[0] with the new main image
    if (body.image && typeof body.image === "string" && !Array.isArray(body.gallery)) {
      if (Array.isArray((currentProd as any).gallery) && (currentProd as any).gallery.length > 0) {
        const rest = (currentProd as any).gallery.slice(1).filter((g: string) => g && g !== body.image);
        body.gallery = [body.image, ...rest];
      } else {
        body.gallery = [body.image];
      }
    }

    const updated = await Product.findOneAndUpdate(
      { _id: (currentProd as any)._id },
      { $set: body },
      { new: true, returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json({ error: `Product not found with identifier: ${id}` }, { status: 404 });
    }
    await invalidateCatalogueAndHeaderCache();
    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PUT /api/products/[id] error:", error);
    return NextResponse.json({ error: error.message || "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required to delete products." },
        { status: 401 }
      );
    }

    await connectDB();
    const { id } = await params;
    const filter = buildProductFilter(id);
    const deleted = await Product.findOneAndDelete(filter);
    if (!deleted) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    await invalidateCatalogueAndHeaderCache();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ error: error.message || "Failed to delete product" }, { status: 500 });
  }
}
