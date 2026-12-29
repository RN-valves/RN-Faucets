import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { escapeRegex, requireAdminAuth } from "@/lib/security";
import { invalidateCatalogueAndHeaderCache } from "@/lib/catalogueData";

export async function GET(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }
    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, parseInt(searchParams.get("limit") || "20", 10));
    const exportAll = searchParams.get("exportAll") === "true";

    const conditions: Record<string, any>[] = [
      {
        $or: [
          { image: { $exists: true, $ne: "" } },
          { gallery: { $exists: true, $not: { $size: 0 } } },
        ],
      },
    ];

    if (q) {
      const safeQ = escapeRegex(q);
      conditions.push({
        $or: [
          { code: { $regex: safeQ, $options: "i" } },
          { skuCode: { $regex: safeQ, $options: "i" } },
          { article: { $regex: safeQ, $options: "i" } },
          { name: { $regex: safeQ, $options: "i" } },
          { id: { $regex: safeQ, $options: "i" } },
          { image: { $regex: safeQ, $options: "i" } },
          { gallery: { $regex: safeQ, $options: "i" } },
        ],
      });
    }

    const finalFilter = conditions.length > 1 ? { $and: conditions } : conditions[0];

    if (exportAll) {
      const allProducts = await Product.find(finalFilter)
        .select("id code skuCode article name image gallery createdDate")
        .sort({ id: 1 })
        .lean();

      const exportedImages: any[] = [];
      allProducts.forEach((p: any) => {
        const rawGal = Array.isArray(p.gallery) ? p.gallery.filter(Boolean) : [];
        const galleryList =
          p.image && rawGal.length > 0
            ? [p.image, ...rawGal.filter((g: string) => g !== p.image)]
            : rawGal.length > 0
            ? rawGal
            : p.image
            ? [p.image]
            : [];

        galleryList.forEach((imgUrl: string, idx: number) => {
          if (imgUrl) {
            exportedImages.push({
              id: `${p.id}_img_${idx}`,
              article: p.article || "",
              sku_code: p.skuCode || p.code || p.id,
              image: imgUrl,
              is_main: imgUrl === p.image || idx === 0 ? 1 : 0,
            });
          }
        });
      });

      return NextResponse.json({
        images: exportedImages,
        total: exportedImages.length,
      });
    }

    const [products, total] = await Promise.all([
      Product.find(finalFilter)
        .select("id code skuCode article name image gallery createdDate updatedAt")
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(finalFilter),
    ]);

    // Flatten image entries matching Laravel ProductImage format
    const images: any[] = [];
    products.forEach((p: any) => {
      const rawGal = Array.isArray(p.gallery) ? p.gallery.filter(Boolean) : [];
      const galleryList =
        p.image && rawGal.length > 0
          ? [p.image, ...rawGal.filter((g: string) => g !== p.image)]
          : rawGal.length > 0
          ? rawGal
          : p.image
          ? [p.image]
          : [];

      galleryList.forEach((imgUrl: string, idx: number) => {
        if (imgUrl) {
          images.push({
            id: `${p.id}_img_${idx}`,
            productId: p.id,
            imageIndex: idx,
            skuCode: p.skuCode || p.code || p.id,
            article: p.article || "",
            name: p.name,
            image: imgUrl,
            isPrimary: imgUrl === p.image || idx === 0,
            createdAt: p.createdDate || "",
          });
        }
      });
    });

    return NextResponse.json({
      images,
      total: images.length,
      totalProducts: total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error: any) {
    console.error("GET /api/product-images error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch product images" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }
    await connectDB();
    const body = await request.json();
    const { sku_code, skuCode, image, article, is_main, isPrimary } = body;

    const targetCode = (sku_code || skuCode || article || "").toString().trim();
    const imageUrl = (image || "").toString().trim();
    const makePrimary = Boolean(is_main === 1 || is_main === "1" || is_main === true || isPrimary === true);

    if (!targetCode) {
      return NextResponse.json({ error: "Product SKU code or article is required." }, { status: 400 });
    }

    if (!imageUrl) {
      return NextResponse.json({ error: "Image URL is required." }, { status: 400 });
    }

    const safeCode = escapeRegex(targetCode);
    const product = await Product.findOne({
      $or: [
        { skuCode: { $regex: `^${safeCode}$`, $options: "i" } },
        { code: { $regex: `^${safeCode}$`, $options: "i" } },
        { article: { $regex: `^${safeCode}$`, $options: "i" } },
        { id: targetCode },
      ],
    });

    if (!product) {
      return NextResponse.json({ error: `Product with SKU Code "${targetCode}" not found!` }, { status: 404 });
    }

    const currentGallery = Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery.filter(Boolean)
      : product.image
      ? [product.image]
      : [];

    if (currentGallery.includes(imageUrl) && !makePrimary) {
      return NextResponse.json({
        success: true,
        message: "Product image already exists in gallery — skipped duplicate.",
      });
    }

    const updatedGallery = currentGallery.includes(imageUrl)
      ? currentGallery
      : [...currentGallery, imageUrl];

    const updatePayload: any = { gallery: updatedGallery };
    if (!product.image || makePrimary) {
      updatePayload.image = imageUrl;
      updatePayload.gallery = [imageUrl, ...updatedGallery.filter((g) => g !== imageUrl)];
    }

    await Product.findByIdAndUpdate(product._id, { $set: updatePayload });
    await invalidateCatalogueAndHeaderCache();

    return NextResponse.json({
      success: true,
      message: `Product image linked successfully to SKU ${product.skuCode || product.code}.`,
    });
  } catch (error: any) {
    console.error("POST /api/product-images error:", error);
    return NextResponse.json({ error: error.message || "Failed to add product image" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }
    await connectDB();
    const body = await request.json();
    const { productId, skuCode, oldImage, newImage, imageIndex, isPrimary } = body;

    const cleanNewImage = String(newImage || "").trim();
    if (!cleanNewImage) {
      return NextResponse.json({ error: "New Image URL is required." }, { status: 400 });
    }

    const lookupKey = String(productId || skuCode || "").trim();
    if (!lookupKey) {
      return NextResponse.json({ error: "Product ID or SKU Code is required." }, { status: 400 });
    }

    const safeKey = escapeRegex(lookupKey);
    const product = await Product.findOne({
      $or: [
        { id: lookupKey },
        { code: { $regex: `^${safeKey}$`, $options: "i" } },
        { skuCode: { $regex: `^${safeKey}$`, $options: "i" } },
      ],
    });

    if (!product) {
      return NextResponse.json({ error: `Product "${lookupKey}" not found.` }, { status: 404 });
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

    const wasPrimary = oldImage === product.image || imageIndex === 0;

    if (typeof imageIndex === "number" && imageIndex >= 0 && imageIndex < galleryList.length) {
      galleryList[imageIndex] = cleanNewImage;
    } else if (oldImage && galleryList.includes(oldImage)) {
      galleryList = galleryList.map((img) => (img === oldImage ? cleanNewImage : img));
    } else {
      galleryList.push(cleanNewImage);
    }

    let nextPrimary = product.image;
    if (isPrimary || wasPrimary || !nextPrimary) {
      nextPrimary = cleanNewImage;
      galleryList = [cleanNewImage, ...galleryList.filter((img) => img !== cleanNewImage)];
    }

    // Deduplicate gallery while preserving order
    const uniqueGallery = Array.from(new Set(galleryList.filter(Boolean)));

    await Product.findByIdAndUpdate(product._id, {
      $set: {
        image: nextPrimary,
        gallery: uniqueGallery,
      },
    });
    await invalidateCatalogueAndHeaderCache();

    return NextResponse.json({
      success: true,
      message: `Updated product image for ${product.skuCode || product.code}.`,
    });
  } catch (error: any) {
    console.error("PUT /api/product-images error:", error);
    return NextResponse.json({ error: error.message || "Failed to update product image" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }
    await connectDB();
    const body = await request.json();
    const { productId, skuCode, image, imageIndex } = body;

    const lookupKey = String(productId || skuCode || "").trim();
    if (!lookupKey) {
      return NextResponse.json({ error: "Product ID or SKU Code is required." }, { status: 400 });
    }

    const safeKey = escapeRegex(lookupKey);
    const product = await Product.findOne({
      $or: [
        { id: lookupKey },
        { code: { $regex: `^${safeKey}$`, $options: "i" } },
        { skuCode: { $regex: `^${safeKey}$`, $options: "i" } },
      ],
    });

    if (!product) {
      return NextResponse.json({ error: `Product "${lookupKey}" not found.` }, { status: 404 });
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

    if (typeof imageIndex === "number" && imageIndex >= 0 && imageIndex < galleryList.length) {
      galleryList.splice(imageIndex, 1);
    } else if (image) {
      galleryList = galleryList.filter((img) => img !== image);
    }

    const nextPrimary =
      product.image === image
        ? galleryList[0] || ""
        : product.image || galleryList[0] || "";

    await Product.findByIdAndUpdate(product._id, {
      $set: {
        image: nextPrimary,
        gallery: galleryList,
      },
    });
    await invalidateCatalogueAndHeaderCache();

    return NextResponse.json({
      success: true,
      message: `Deleted product image from ${product.skuCode || product.code}.`,
    });
  } catch (error: any) {
    console.error("DELETE /api/product-images error:", error);
    return NextResponse.json({ error: error.message || "Failed to delete product image" }, { status: 500 });
  }
}
