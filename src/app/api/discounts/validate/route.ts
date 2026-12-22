import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Discount from "@/models/Discount";
import { isCashOnDelivery } from "@/lib/shippingFee";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { code, cartTotal, paymentMethod } = body;

    const numericCartTotal = Number(cartTotal) || 0;

    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { valid: false, message: "Please provide a valid coupon code." },
        { status: 400 }
      );
    }

    const cleanCode = code.trim().toUpperCase();
    const strippedCode = cleanCode.replace(/%+$/, "");
    const candidatePatterns = Array.from(new Set([cleanCode, strippedCode].filter(Boolean))).map(
      (c) => new RegExp(`^${escapeRegex(c)}$`, "i")
    );

    // Query active discount by name, code, or aliases
    const discount: any = await Discount.findOne({
      $or: [
        { name: { $in: candidatePatterns } },
        { code: { $in: candidatePatterns } },
        { aliases: { $in: candidatePatterns } },
      ],
      status: { $in: ["Active", "active"] as any },
    }).lean();

    if (!discount) {
      return NextResponse.json({
        valid: false,
        message: "Invalid or inactive coupon code.",
      });
    }

    // Check scheduled start date if present (e.g. Christmas Sale goes live 23 Dec 00:00 IST)
    if (discount.startsAt) {
      const startDt = new Date(discount.startsAt);
      if (!isNaN(startDt.getTime()) && startDt.getTime() > Date.now()) {
        const formattedStart = startDt.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          timeZone: "Asia/Kolkata",
        });
        return NextResponse.json({
          valid: false,
          notStarted: true,
          startsAt: startDt.toISOString(),
          message: `Coupon ${discount.name} goes live on ${formattedStart} at 12:00 AM IST when the Christmas Sale begins!`,
        });
      }
    }

    // Check expiration date if present
    if (discount.expiredAt) {
      const expiry = new Date(discount.expiredAt);
      if (!isNaN(expiry.getTime()) && expiry.getTime() < Date.now()) {
        return NextResponse.json({
          valid: false,
          message: "This coupon code has expired.",
        });
      }
    }

    // Check prepaid-only condition if applicable
    const isPrepaidOnly = Boolean(discount.prepaidOnly);
    const grantsFreeShipping = Boolean(discount.freeShipping);
    if (isPrepaidOnly && isCashOnDelivery(paymentMethod)) {
      return NextResponse.json({
        valid: false,
        prepaidOnly: true,
        message: `Coupon ${discount.name} is valid only on Prepaid (Online Payment) orders. Switch to Online Payment to get ${discount.value}% OFF${grantsFreeShipping ? " + Free Shipping" : ""}!`,
      });
    }

    const minAmount = Number(discount.startValue) || 0;
    const maxAmount = Number(discount.endValue) || 999999999;

    // Check boundary condition: startValue <= cartTotal <= endValue
    if (numericCartTotal < minAmount) {
      return NextResponse.json({
        valid: false,
        message: `Coupon ${discount.name} requires a minimum order value of ₹${minAmount.toLocaleString("en-IN")}. Add ₹${(minAmount - numericCartTotal).toLocaleString("en-IN")} more to apply.`,
        minAmount,
        neededAmount: Math.max(0, minAmount - numericCartTotal),
      });
    }

    if (maxAmount > minAmount && numericCartTotal > maxAmount) {
      return NextResponse.json({
        valid: false,
        message: `Coupon ${discount.name} is valid for orders up to ₹${maxAmount.toLocaleString("en-IN")}.`,
        maxAmount,
      });
    }

    // Calculate discount deduction
    let discountAmount = 0;
    const discountType = (discount.type || "").toLowerCase();

    if (discountType === "amount" || discountType === "flat" || discountType === "fixed") {
      discountAmount = Number(discount.value) || 0;
    } else {
      // Percentage calculation
      const percent = Number(discount.value) || 0;
      discountAmount = Math.round((numericCartTotal * percent) / 100);
    }

    // Discount cannot exceed the cart total
    discountAmount = Math.min(discountAmount, numericCartTotal);
    const finalTotal = Math.max(0, numericCartTotal - discountAmount);

    const shippingSuffix =
      grantsFreeShipping && !isCashOnDelivery(paymentMethod)
        ? " + FREE Shipping on Prepaid order!"
        : ".";

    return NextResponse.json({
      valid: true,
      code: discount.name,
      type: discount.type,
      value: discount.value,
      discountAmount,
      finalTotal,
      prepaidOnly: isPrepaidOnly,
      freeShipping: grantsFreeShipping,
      message: `Coupon ${discount.name} applied! You saved ₹${discountAmount.toLocaleString("en-IN")}${shippingSuffix}`,
    });
  } catch (error: any) {
    console.error("POST /api/discounts/validate error:", error);
    return NextResponse.json(
      { valid: false, message: error.message || "Failed to validate coupon." },
      { status: 500 }
    );
  }
}
