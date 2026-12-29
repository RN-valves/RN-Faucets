import crypto from "crypto";

export interface CreateOrderParams {
  amount: number; // in INR (e.g. 1500)
  currency?: string; // default "INR"
  receipt?: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  entity: string;
  amount: number; // in paise
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  notes: Record<string, any>;
  created_at: number;
}

export function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

  if (!keyId || !keySecret) {
    console.warn("Razorpay credentials are not fully configured in environment variables.");
  }

  return { keyId, keySecret };
}

/**
 * Creates a Razorpay order via REST API
 */
export async function createRazorpayOrder({
  amount,
  currency = "INR",
  receipt,
  notes = {},
}: CreateOrderParams): Promise<RazorpayOrderResponse> {
  const { keyId, keySecret } = getRazorpayCredentials();

  if (!keyId || !keySecret) {
    throw new Error("Razorpay Key ID or Secret is missing in environment variables.");
  }

  const amountInPaise = Math.round(amount * 100);

  const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authHeader,
    },
    body: JSON.stringify({
      amount: amountInPaise,
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: {
        company: "RN Valves & Faucets",
        account_bank: "IDFC FIRST Bank",
        ...notes,
      },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Razorpay Order Creation Failed:", data);
    throw new Error(data.error?.description || "Failed to create Razorpay order");
  }

  return data as RazorpayOrderResponse;
}

function safeHexEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a).trim(), "utf8");
  const bufB = Buffer.from(String(b).trim(), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies Razorpay payment signature
 */
export function verifyRazorpayPaymentSignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const { keySecret } = getRazorpayCredentials();

  if (!keySecret) {
    throw new Error("Razorpay Secret is missing.");
  }

  const generatedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return safeHexEqual(generatedSignature, signature);
}

export function verifyRazorpayPaymentLinkSignature({
  paymentLinkId,
  referenceId,
  status,
  paymentId,
  signature,
}: {
  paymentLinkId: string;
  referenceId: string;
  status: string;
  paymentId: string;
  signature: string;
}): boolean {
  const { keySecret } = getRazorpayCredentials();
  if (!keySecret) {
    throw new Error("Razorpay Secret is missing.");
  }

  const payload = `${paymentLinkId}|${referenceId}|${status}|${paymentId}`;
  const generatedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(payload)
    .digest("hex");

  return safeHexEqual(generatedSignature, signature);
}

/**
 * Creates a Razorpay Payment Link
 */
export async function createRazorpayPaymentLink({
  amount,
  referenceId,
  description,
  customer,
  callbackUrl,
}: {
  amount: number;
  referenceId?: string;
  description?: string;
  customer: {
    name: string;
    contact: string;
    email?: string;
  };
  callbackUrl?: string;
}) {
  const { keyId, keySecret } = getRazorpayCredentials();
  if (!keyId || !keySecret) throw new Error("Razorpay credentials missing in environment");

  const amountInPaise = Math.round(amount * 100);
  const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;

  const payload: Record<string, any> = {
    amount: amountInPaise,
    currency: "INR",
    accept_partial: false,
    reference_id: referenceId,
    description: description || `RN Valves Order ${referenceId || ""}`,
    customer: {
      name: customer.name || "Customer",
      contact: customer.contact ? customer.contact.replace(/\D/g, "").slice(-10) : "9999999999",
      email: customer.email && customer.email.includes("@") ? customer.email : "ecommerce@rnvalves.com",
    },
    notify: {
      sms: true,
      email: true,
      whatsapp: true,
    },
    reminder_enable: true,
    notes: {
      company: "RN Valves & Faucets",
    },
  };

  if (callbackUrl) {
    payload.callback_url = callbackUrl;
    payload.callback_method = "get";
  }

  const response = await fetch("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authHeader,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.description || "Failed to create Razorpay Payment Link");
  }

  return data;
}

/**
 * Fetches live status & details of a Razorpay Payment Link
 */
export async function fetchRazorpayPaymentLink(payLinkId: string) {
  const { keyId, keySecret } = getRazorpayCredentials();
  if (!keyId || !keySecret || !payLinkId) return null;

  const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
  const response = await fetch(`https://api.razorpay.com/v1/payment_links/${encodeURIComponent(payLinkId)}`, {
    method: "GET",
    headers: {
      Authorization: authHeader,
    },
    cache: "no-store",
  });

  if (!response.ok) return null;
  return response.json();
}


