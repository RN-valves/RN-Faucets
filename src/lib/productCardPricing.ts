/**
 * Shared product-card price, MRP, discount %, and clean display spec resolution
 * used across both Homepage/PDP carousels and the Category Product List Grid.
 */

export interface ProductCardPricing {
  sellingPrice: number;
  mrp: number;
  hasDiscount: boolean;
  discountPercent: number;
}

export function resolveProductCardPricing(item: any): ProductCardPricing {
  if (!item) {
    return { sellingPrice: 0, mrp: 0, hasDiscount: false, discountPercent: 0 };
  }

  const sellingPrice = Number(
    item.inSelling && Number(item.inSelling) > 0
      ? item.inSelling
      : item.in_selling && Number(item.in_selling) > 0
      ? item.in_selling
      : item.price && Number(item.price) > 0
      ? item.price
      : item.inMrp && Number(item.inMrp) > 0
      ? item.inMrp
      : item.inV1Mrp || item.in_v1_mrp || item.v1_mrp
      ? Number(item.inV1Mrp || item.in_v1_mrp || item.v1_mrp) * 0.5
      : 0
  );

  const mrp = Number(
    item.inV1Mrp && Number(item.inV1Mrp) > 0
      ? item.inV1Mrp
      : item.in_v1_mrp && Number(item.in_v1_mrp) > 0
      ? item.in_v1_mrp
      : item.v1_mrp && Number(item.v1_mrp) > 0
      ? item.v1_mrp
      : item.originalPrice && Number(item.originalPrice) > 0
      ? item.originalPrice
      : item.inMrp && sellingPrice > 0 && Number(item.inMrp) > sellingPrice
      ? item.inMrp
      : sellingPrice > 0
      ? sellingPrice * 2
      : 0
  );

  const hasDiscount = mrp > sellingPrice && sellingPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((mrp - sellingPrice) / mrp) * 100)
    : 0;

  return { sellingPrice, mrp, hasDiscount, discountPercent };
}

export function cleanCardMetaText(raw?: string | null): string {
  const val = String(raw || "").trim();
  if (!val || val === "-" || val.toLowerCase() === "na") {
    return "";
  }
  return val;
}
