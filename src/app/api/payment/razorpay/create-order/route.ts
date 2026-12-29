import { NextResponse } from "next/server";
import { createRazorpayOrder } from "@/lib/razorpay";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import { checkRateLimit, getClientIp, sanitizeObject } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`rzp-create-order:${ip}`, 20, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many payment initialization attempts. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = sanitizeObject(await request.json());
    const { receipt, notes } = body;

    if (!receipt || typeof receipt !== "string" || !receipt.trim()) {
      return NextResponse.json(
        { error: "A valid order reference (receipt) is required." },
        { status: 400 }
      );
    }

    await connectDB();

    const cleanReceipt = receipt.trim();
    const existingOrder: any = await Order.findOne({
      $or: [{ id: cleanReceipt }, { uuid: cleanReceipt }],
    }).lean();

    if (!existingOrder) {
      return NextResponse.json(
        { error: "Order not found. Please initialize your order before starting payment." },
        { status: 404 }
      );
    }

    if (existingOrder.paymentStatus === "Paid") {
      return NextResponse.json(
        { error: "This order has already been paid." },
        { status: 409 }
      );
    }

    // Strictly use server-computed authoritative order total — never trust client amount
    const authoritativeAmount = Number(existingOrder.totalAmount);
    if (!authoritativeAmount || isNaN(authoritativeAmount) || authoritativeAmount <= 0) {
      return NextResponse.json(
        { error: "Order total is invalid." },
        { status: 400 }
      );
    }

    const safeNotes: Record<string, string> = {
      order_id: String(existingOrder.id || cleanReceipt),
    };
    if (notes && typeof notes === "object") {
      if (typeof notes.customer_name === "string") {
        safeNotes.customer_name = notes.customer_name.slice(0, 120);
      }
      if (typeof notes.customer_phone === "string") {
        safeNotes.customer_phone = notes.customer_phone.slice(0, 20);
      }
    }

    const razorpayOrder = await createRazorpayOrder({
      amount: authoritativeAmount,
      receipt: existingOrder.id || cleanReceipt,
      notes: safeNotes,
    });

    await Order.findByIdAndUpdate(existingOrder._id, {
      $set: { razorpayOrderId: razorpayOrder.id },
    }).catch(() => {});

    return NextResponse.json({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount, // in paise
      currency: razorpayOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error("Error creating Razorpay order:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create Razorpay order" },
      { status: 500 }
    );
  }
}
