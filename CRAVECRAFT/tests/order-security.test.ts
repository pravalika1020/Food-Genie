import { describe, expect, it } from "vitest";
import {
  createOrderFromServerItems,
  getOrderById,
} from "@/lib/data/order-repo";
import { getDemoDb, persistDemoDb } from "@/lib/data/demo-store";
import {
  DEMO_USERS,
  SEED_DELIVERY_ASSIGNMENTS,
  SEED_ORDERS,
} from "@/lib/data/seed-data";
import { verifyRazorpayPaymentSignature } from "@/lib/payments/razorpay";
import { validateIndianAddressInput } from "@/lib/locations/address-validation";
import crypto from "crypto";

describe("Server Order Security & Idempotency", () => {
  const customer = DEMO_USERS[0];

  it("prevents duplicate order creation using idempotencyKey and computes totals server-side", async () => {
    const key = `test-idem-${Date.now()}`;
    const first = await createOrderFromServerItems({
      user: customer,
      idempotencyKey: key,
      items: [
        {
          foodItemId: "33333333-3333-4333-8333-333333333301", // ₹119
          quantity: 1,
        },
      ],
      addressSnapshot: {
        label: "Home",
        recipientName: "Aarav",
        phone: "+91 98765 43210",
        line1: "204 Bluebell Residency",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
      },
      paymentMethod: "cod",
    });

    expect(first.duplicate).toBe(false);
    expect(first.order.pricing.foodSubtotalPaise).toBe(11900);
    expect(first.order.pricing.deliveryFeePaise).toBe(0);
    expect(first.order.pricing.platformFeePaise).toBe(200);

    const second = await createOrderFromServerItems({
      user: customer,
      idempotencyKey: key,
      items: [
        {
          foodItemId: "33333333-3333-4333-8333-333333333301",
          quantity: 1,
        },
      ],
      addressSnapshot: {
        label: "Home",
        recipientName: "Aarav",
        phone: "+91 98765 43210",
        line1: "204 Bluebell Residency",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
      },
      paymentMethod: "cod",
    });

    expect(second.duplicate).toBe(true);
    expect(second.order.id).toBe(first.order.id);
  });

  it("rejects mixed-restaurant orders cleanly", async () => {
    await expect(
      createOrderFromServerItems({
        user: customer,
        idempotencyKey: `mixed-${Date.now()}`,
        items: [
          { foodItemId: "33333333-3333-4333-8333-333333333301", quantity: 1 },
          { foodItemId: "33333333-3333-4333-8333-333333333305", quantity: 1 },
        ],
        addressSnapshot: {
          label: "Home",
          recipientName: "Aarav",
          phone: "+91 98765 43210",
          line1: "204 Bluebell Residency",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560038",
        },
        paymentMethod: "cod",
      })
    ).rejects.toThrow(/same restaurant/i);
  });

  it("verifies Razorpay HMAC-SHA256 payment signatures accurately", () => {
    process.env.RAZORPAY_KEY_SECRET = "test_secret_123";
    const orderId = "order_test_1";
    const paymentId = "pay_test_1";
    const validSig = crypto
      .createHmac("sha256", "test_secret_123")
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig,
      })
    ).toBe(true);

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: "0".repeat(64),
      })
    ).toBe(false);
  });

  it("enforces strict Indian pincode and address validation and starts with zero fake orders", () => {
    expect(SEED_ORDERS.length).toBe(0);
    expect(SEED_DELIVERY_ASSIGNMENTS.length).toBe(0);

    const invalidPin = validateIndianAddressInput({
      recipientName: "Kiran Kumar",
      phone: "9876543210",
      line1: "14 Seven Roads Circle",
      city: "Kadapa",
      state: "Andhra Pradesh",
      pincode: "012345",
    });
    expect(invalidPin.valid).toBe(false);

    const mismatchedZone = validateIndianAddressInput({
      recipientName: "Kiran Kumar",
      phone: "9876543210",
      line1: "14 Seven Roads Circle",
      city: "Kadapa",
      state: "Andhra Pradesh",
      pincode: "110001",
    });
    expect(mismatchedZone.valid).toBe(false);

    const validAp = validateIndianAddressInput({
      recipientName: "Kiran Kumar",
      phone: "09876543210",
      line1: "14 Seven Roads Circle, Near Clock Tower",
      city: "Kadapa",
      state: "Andhra Pradesh",
      pincode: "516001",
    });
    expect(validAp.valid).toBe(true);
    if (validAp.valid) {
      expect(validAp.data.phone).toBe("+919876543210");
      expect(validAp.data.pincode).toBe("516001");
    }
  });

  it("progresses confirmed orders through real elapsed lifecycle milestones without blocking fast checks", async () => {
    const created = await createOrderFromServerItems({
      user: customer,
      idempotencyKey: `lifecycle-${Date.now()}`,
      items: [
        { foodItemId: "33333333-3333-4333-8333-333333333301", quantity: 1 },
      ],
      addressSnapshot: {
        label: "Home",
        recipientName: "Kiran Kumar",
        phone: "+919876543210",
        line1: "14 Seven Roads Circle, Kadapa",
        city: "Kadapa",
        state: "Andhra Pradesh",
        pincode: "516001",
      },
      paymentMethod: "cod",
    });

    // Newly created order stays at 'confirmed' immediately (<8s)
    const fresh = await getOrderById(created.order.id);
    expect(fresh?.status).toBe("confirmed");

    // Simulate 45 seconds elapsed since confirmation
    const db = getDemoDb();
    const target = db.orders.find((o) => o.id === created.order.id);
    expect(target).toBeDefined();
    if (target) {
      const fortyFiveSecondsAgo = new Date(Date.now() - 45_000).toISOString();
      target.createdAt = fortyFiveSecondsAgo;
      target.statusTimeline.forEach((ev) => {
        ev.timestamp = fortyFiveSecondsAgo;
      });
      persistDemoDb(db);
    }

    const updated = await getOrderById(created.order.id);
    expect(updated?.status).toBe("ready_for_pickup");
    expect(
      updated?.statusTimeline.map((ev) => ev.status)
    ).toEqual([
      "pending_payment",
      "confirmed",
      "accepted_by_restaurant",
      "preparing",
      "ready_for_pickup",
    ]);
    expect(updated?.deliveryPartnerName).toBeTruthy();
  });
});
