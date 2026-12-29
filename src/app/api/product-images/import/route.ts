import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { escapeRegex, requireAdminAuth } from "@/lib/security";
import { invalidateCatalogueAndHeaderCache } from "@/lib/catalogueData";

function getVal(row: any, candidates: string[]): any {
  if (!row || typeof row !== "object") return undefined;
  for (const c of candidates) {
    if (row[c] !== undefined && row[c] !== "") return row[c];
  }
  const normCandidates = candidates.map((c) => c.toLowerCase().replace(/[\s_-]+/g, ""));
  for (const [k, v] of Object.entries(row)) {
    const normK = k.trim().toLowerCase().replace(/[\s_-]+/g, "");
    if (normCandidates.includes(normK) && v !== undefined && v !== "") {
      return v;
    }
  }
  return undefined;
}

function isTruthyMain(val: any): boolean {
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val === 1;
  const s = String(val ?? "").trim().toLowerCase();
  return ["1", "yes", "y", "true", "main"].includes(s);
}

export async function POST(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }
    await connectDB();
    const body = await request.json();
    const items = Array.isArray(body) ? body : body.images || body.products;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Invalid array provided for product images import" }, { status: 400 });
    }

    let createdCount = 0;
    let updatedCount = 0;
    let mainSyncedCount = 0;
    let errorCount = 0;

    for (const item of items) {
      try {
        const rowIdRaw = getVal(item, ["id", "image_id", "row_id"]);
        const skuCodeVal = getVal(item, ["sku_code", "skuCode", "sku", "product_code", "code", "article"]);
        const imgUrlRaw = getVal(item, ["image", "image_url", "url", "product_image", "img"]);
        const forceMainRaw = getVal(item, ["is_main", "update_main", "isPrimary", "primary"]);
        const imgUrl = (imgUrlRaw ?? "").toString().trim();
        const forceMain = isTruthyMain(forceMainRaw);

        // Parse rowId like "924_img_0" if present
        let parsedProdIdFromRow = "";
        let parsedImgIndex: number | null = null;
        if (rowIdRaw !== undefined && rowIdRaw !== "") {
          const rowIdStr = String(rowIdRaw).trim();
          const match = rowIdStr.match(/^(.+)_img_(\d+)$/i);
          if (match) {
            parsedProdIdFromRow = match[1].trim();
            parsedImgIndex = parseInt(match[2], 10);
          }
        }

        const targetCode = String(skuCodeVal || parsedProdIdFromRow || "").trim();
        if (!targetCode || !imgUrl) {
          errorCount++;
          continue;
        }

        const safeTarget = escapeRegex(targetCode);
        const orQuery: any[] = [
          { skuCode: { $regex: `^${safeTarget}$`, $options: "i" } },
          { code: { $regex: `^${safeTarget}$`, $options: "i" } },
          { article: { $regex: `^${safeTarget}$`, $options: "i" } },
          { id: targetCode },
        ];
        if (parsedProdIdFromRow) {
          orQuery.unshift({ id: parsedProdIdFromRow });
        }

        const product = await Product.findOne({ $or: orQuery });

        if (!product) {
          errorCount++;
          continue;
        }

        const rawGal = Array.isArray(product.gallery) ? product.gallery.filter(Boolean) : [];
        let galleryList =
          product.image && rawGal.length > 0
            ? [product.image, ...rawGal.filter((g: string) => g !== product.image)]
            : rawGal.length > 0
            ? [...rawGal]
            : product.image
            ? [product.image]
            : [];

        let nextPrimary = product.image || "";

        if (parsedImgIndex !== null && parsedImgIndex >= 0 && parsedImgIndex < galleryList.length) {
          // Update Template mode: replace existing image at parsedImgIndex
          const oldAtIdx = galleryList[parsedImgIndex];
          galleryList[parsedImgIndex] = imgUrl;
          updatedCount++;

          if (forceMain || parsedImgIndex === 0 || oldAtIdx === product.image) {
            nextPrimary = imgUrl;
            mainSyncedCount++;
          }
        } else if (galleryList.includes(imgUrl)) {
          updatedCount++;
          if (forceMain && nextPrimary !== imgUrl) {
            nextPrimary = imgUrl;
            galleryList = [imgUrl, ...galleryList.filter((g) => g !== imgUrl)];
            mainSyncedCount++;
          }
        } else {
          // Add New mode
          galleryList.push(imgUrl);
          createdCount++;
          if (!nextPrimary || forceMain) {
            nextPrimary = imgUrl;
            galleryList = [imgUrl, ...galleryList.filter((g) => g !== imgUrl)];
            mainSyncedCount++;
          }
        }

        const uniqueGallery = Array.from(new Set(galleryList.filter(Boolean)));
        await Product.findByIdAndUpdate(product._id, {
          $set: {
            image: nextPrimary || uniqueGallery[0] || "",
            gallery: uniqueGallery,
          },
        });
      } catch (err) {
        console.error("Error importing product image item:", err);
        errorCount++;
      }
    }

    const totalProcessed = createdCount + updatedCount;
    if (totalProcessed === 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Failed to import product images: 0 products matched. ${errorCount} rows were skipped or invalid. Please check column headers ('sku_code' and 'image').`,
          imported: 0,
          failed: errorCount,
        },
        { status: 400 }
      );
    }

    await invalidateCatalogueAndHeaderCache();

    return NextResponse.json({
      success: true,
      message: `Import finished: ${updatedCount} updated, ${createdCount} created, ${errorCount} skipped.${mainSyncedCount > 0 ? ` Website main image synced for ${mainSyncedCount} product(s).` : ""}`,
      imported: totalProcessed,
      created: createdCount,
      updated: updatedCount,
      mainSynced: mainSyncedCount,
      failed: errorCount,
    });
  } catch (error: any) {
    console.error("POST /api/product-images/import error:", error);
    return NextResponse.json({ error: error.message || "Failed to process product images import" }, { status: 500 });
  }
}
