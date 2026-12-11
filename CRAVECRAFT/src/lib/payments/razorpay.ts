import crypto from "crypto";
import Razorpay from "razorpay";
import { isRazorpayConfigured } from "@/lib/env";

let razorpayInstance: Razorpay | null = null;

function getRazorpayClient(): Razorpay | null {
  if (!isRazorpayConfigured()) return null;
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
  }
  return razorpayInstance;
}

export async function createGatewayOrder(params: {
  amountPaise: number;
  receipt: string;
}): Promise<{
  mode: "razorpay" | "demo";
  gatewayOrderId: string;
  keyId: string | null;
  amountPaise: number;
  currency: "INR";
}> {
  const client = getRazorpayClient();
  if (client) {
    const rpOrder = await client.orders.create({
      amount: params.amountPaise,
      currency: "INR",
      receipt: params.receipt,
    });
    return {
      mode: "razorpay",
      gatewayOrderId: rpOrder.id,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      amountPaise: Number(rpOrder.amount),
      currency: "INR",
    };
  }

  // Test/Demo fallback when Razorpay keys are not yet configured
  return {
    mode: "demo",
    gatewayOrderId: `order_demo_${crypto.randomBytes(8).toString("hex")}`,
    keyId: null,
    amountPaise: params.amountPaise,
    currency: "INR",
  };
}

export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest("hex");

  try {
    const a = Buffer.from(params.razorpaySignature, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  try {
    const a = Buffer.from(signature, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
