import ProductDetailClient from "./ProductDetailClient";
import { getPublicProductByIdentifier } from "@/lib/productSeo";

export default async function FaucetProductPage({
  params,
}: {
  params: Promise<{ category: string; productId: string }>;
}) {
  const { category, productId } = await params;
  let initialProduct: any = null;
  try {
    initialProduct = await getPublicProductByIdentifier(productId);
  } catch {
    initialProduct = null;
  }

  return (
    <ProductDetailClient
      category={category}
      productId={productId}
      initialProduct={initialProduct}
    />
  );
}
