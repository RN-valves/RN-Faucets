import { notFound, permanentRedirect } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import {
  findActiveReplacementProduct,
  getPublicProductByIdentifier,
} from "@/lib/productSeo";
import {
  getPublicCategoriesCached,
  getPublicSubcategoriesCached,
} from "@/lib/catalogueData";
import {
  buildProductSlug,
  getProductCategorySlug,
  getProductPath,
} from "@/lib/productUrl";

const STRIPPED_REDIRECT_PARAMS = new Set(["_token", "search", "q"]);

export default async function FaucetProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string; productId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { category, productId } = await params;
  let initialProduct: any = null;
  let lookupFailed = false;

  try {
    initialProduct = await getPublicProductByIdentifier(productId);
  } catch {
    initialProduct = null;
    lookupFailed = true;
  }

  // Automatic 308 permanent SEO redirect from legacy numeric/SKU/mismatched URLs
  // (e.g. /faucets/brass-valve/1 -> /faucets/brass-valve/rn-forged-brass-ball-valve-nickel-plated-rnbv400015)
  if (initialProduct) {
    const canonicalCat = getProductCategorySlug(initialProduct, category);
    const canonicalSlug = buildProductSlug(initialProduct);
    const currentCat = decodeURIComponent(category || "").trim().toLowerCase();
    const currentProdId = decodeURIComponent(productId || "").trim().toLowerCase();

    if (
      canonicalSlug &&
      (currentCat !== canonicalCat.toLowerCase() ||
        currentProdId !== canonicalSlug.toLowerCase())
    ) {
      const sp = await searchParams;
      const qs = new URLSearchParams();
      if (sp) {
        for (const [k, v] of Object.entries(sp)) {
          if (STRIPPED_REDIRECT_PARAMS.has(k.toLowerCase())) continue;
          if (Array.isArray(v)) {
            v.forEach((val) => qs.append(k, val));
          } else if (typeof v === "string") {
            qs.set(k, v);
          }
        }
      }
      const queryStr = qs.toString();
      const targetPath = getProductPath(initialProduct, category);
      permanentRedirect(queryStr ? `${targetPath}?${queryStr}` : targetPath);
    }
  } else if (!lookupFailed) {
    // Handle legacy 3-segment subcategory URLs redirected from /product/{cat}/{subcat}
    // (e.g. /faucets/cp-faucets/malia-collection -> /faucets/malia-collection)
    let matchedCollectionSlug: string | null = null;
    try {
      const normProd = decodeURIComponent(productId || "").trim().toLowerCase();
      if (normProd) {
        const [subsCached, catsCached] = await Promise.all([
          getPublicSubcategoriesCached(),
          getPublicCategoriesCached(),
        ]);
        const subcategories = Array.isArray(subsCached?.data) ? subsCached.data : [];
        const matchedSub = subcategories.find(
          (s: any) =>
            String(s.slug || "").trim().toLowerCase() === normProd ||
            String(s.id || "").trim().toLowerCase() === normProd
        );
        if (matchedSub) {
          matchedCollectionSlug = String(matchedSub.slug || matchedSub.id || "").trim();
        } else {
          const categories = Array.isArray(catsCached?.data) ? catsCached.data : [];
          const matchedCat = categories.find(
            (c: any) =>
              String(c.slug || "").trim().toLowerCase() === normProd ||
              String(c.id || "").trim().toLowerCase() === normProd
          );
          if (matchedCat) {
            matchedCollectionSlug = String(matchedCat.slug || matchedCat.id || "").trim();
          }
        }
      }
    } catch {
      matchedCollectionSlug = null;
    }

    if (matchedCollectionSlug) {
      permanentRedirect(`/faucets/${encodeURIComponent(matchedCollectionSlug)}`);
    }

    // Recover legacy/discontinued color or size SKUs that have an exact active sibling
    // of the same product in an active collection (avoids dead 404s without Soft 404s)
    let replacementPath: string | null = null;
    try {
      const replacement = await findActiveReplacementProduct(productId);
      if (replacement) {
        replacementPath = getProductPath(replacement, category);
      }
    } catch {
      replacementPath = null;
    }

    if (replacementPath) {
      permanentRedirect(replacementPath);
    }

    // Return true HTTP 404 for truly deleted/nonexistent products (eliminates Soft 404s)
    notFound();
  }

  return (
    <ProductDetailClient
      category={category}
      productId={productId}
      initialProduct={initialProduct}
    />
  );
}
