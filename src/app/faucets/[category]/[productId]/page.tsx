import { permanentRedirect } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import { getPublicProductByIdentifier } from "@/lib/productSeo";
import {
  buildProductSlug,
  getProductCategorySlug,
  getProductPath,
} from "@/lib/productUrl";

export default async function FaucetProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string; productId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { category, productId } = await params;
  let initialProduct: any = null;
  try {
    initialProduct = await getPublicProductByIdentifier(productId);
  } catch {
    initialProduct = null;
  }

  // Automatic 308/301 permanent SEO redirect from legacy numeric/SKU/mismatched URLs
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
  }

  return (
    <ProductDetailClient
      category={category}
      productId={productId}
      initialProduct={initialProduct}
    />
  );
}
