import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { updateOrderStatus } from "@/lib/data/order-repo";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
          };
        };
      };
    };

    const rpOrderId = event.payload?.payment?.entity?.order_id;
    const rpPaymentId = event.payload?.payment?.entity?.id;

    if (rpOrderId && isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient();
      if (admin) {
        const { data: payment } = await admin
          .from("payments")
          .select("order_id, status")
          .eq("razorpay_order_id", rpOrderId)
          .single();

        if (payment?.order_id) {
          if (event.event === "payment.captured" && payment.status !== "captured") {
            await updateOrderStatus(payment.order_id, "confirmed", {
              note: "Confirmed via Razorpay webhook.",
              actorRole: "system",
              paymentStatus: "captured",
              razorpayPaymentId: rpPaymentId,
            });
          } else if (event.event === "payment.failed") {
            await updateOrderStatus(payment.order_id, "payment_failed", {
              note: "Payment failed via Razorpay webhook.",
              actorRole: "system",
              paymentStatus: "failed",
            });
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 400 }
    );
  }
}
