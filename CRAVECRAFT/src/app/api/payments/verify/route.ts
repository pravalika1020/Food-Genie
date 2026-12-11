import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { getOrderById, updateOrderStatus } from "@/lib/data/order-repo";
import { isRazorpayConfigured } from "@/lib/env";
import { verifyRazorpayPaymentSignature } from "@/lib/payments/razorpay";

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().optional(),
  razorpaySignature: z.string().optional(),
  simulateFailure: z.boolean().optional(),
});

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const order = await getOrderById(parsed.data.orderId);
    if (!order || order.customerId !== user.id) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.paymentStatus === "captured" && order.status !== "pending_payment") {
      return NextResponse.json({ order, verified: true, duplicate: true });
    }

    if (parsed.data.simulateFailure) {
      const failed = await updateOrderStatus(order.id, "payment_failed", {
        note: "Payment declined or cancelled by customer.",
        actorRole: "system",
        paymentStatus: "failed",
      });
      return NextResponse.json(
        { error: "Payment failed.", order: failed },
        { status: 400 }
      );
    }

    if (isRazorpayConfigured()) {
      if (
        !parsed.data.razorpayPaymentId ||
        !parsed.data.razorpaySignature ||
        !verifyRazorpayPaymentSignature({
          razorpayOrderId: parsed.data.razorpayOrderId,
          razorpayPaymentId: parsed.data.razorpayPaymentId,
          razorpaySignature: parsed.data.razorpaySignature,
        })
      ) {
        await updateOrderStatus(order.id, "payment_failed", {
          note: "Razorpay signature verification failed.",
          actorRole: "system",
          paymentStatus: "failed",
        });
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }

      const confirmed = await updateOrderStatus(order.id, "confirmed", {
        note: "Razorpay payment verified and captured.",
        actorRole: "system",
        paymentStatus: "captured",
        razorpayPaymentId: parsed.data.razorpayPaymentId,
        razorpayOrderId: parsed.data.razorpayOrderId,
      });
      return NextResponse.json({ order: confirmed, verified: true });
    }

    // Demo test-mode payment confirmation (only when Razorpay keys are unconfigured)
    if (!parsed.data.razorpayOrderId.startsWith("order_demo_")) {
      return NextResponse.json(
        { error: "Invalid test gateway order reference." },
        { status: 400 }
      );
    }

    const confirmed = await updateOrderStatus(order.id, "confirmed", {
      note: "Test-mode payment verified (Razorpay keys not configured).",
      actorRole: "system",
      paymentStatus: "captured",
      razorpayPaymentId:
        parsed.data.razorpayPaymentId || `pay_demo_${Date.now()}`,
      razorpayOrderId: parsed.data.razorpayOrderId,
    });

    return NextResponse.json({
      order: confirmed,
      verified: true,
      mode: "demo",
    });
  } catch {
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
