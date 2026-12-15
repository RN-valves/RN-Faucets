export const ONLINE_FREE_SHIPPING_THRESHOLD = 499;
export const COD_FREE_SHIPPING_THRESHOLD = 999;
export const DELIVERY_CHARGE_AMOUNT = 79;
export const COD_DELIVERY_CHARGE = DELIVERY_CHARGE_AMOUNT;

/**
 * Returns true when the provided payment method represents Cash on Delivery.
 */
export function isCashOnDelivery(paymentMethod?: string | null): boolean {
  const normalized = String(paymentMethod || "").trim().toLowerCase();
  return (
    normalized === "cod" ||
    normalized === "cash on delivery" ||
    normalized.includes("cash on delivery")
  );
}

/**
 * Returns the minimum order subtotal required for free shipping for a payment method.
 */
export function getFreeShippingThreshold(paymentMethod?: string | null): number {
  return isCashOnDelivery(paymentMethod)
    ? COD_FREE_SHIPPING_THRESHOLD
    : ONLINE_FREE_SHIPPING_THRESHOLD;
}

/**
 * Computes the customer-facing shipping / delivery charge:
 * - Online / Prepaid orders: ₹79 below ₹499; FREE (₹0) at ₹499+.
 * - Cash on Delivery orders: ₹79 below ₹999; FREE (₹0) at ₹999+.
 */
export function calculateShippingFee(
  subtotal: number,
  paymentMethod?: string | null
): number {
  if (subtotal <= 0) return 0;
  return subtotal < getFreeShippingThreshold(paymentMethod)
    ? DELIVERY_CHARGE_AMOUNT
    : 0;
}
