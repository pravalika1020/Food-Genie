import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import {
  getDeliveryPartnerByUserId,
  listOrders,
  toggleDeliveryPartnerStatus,
  upsertDeliveryPartner,
} from "@/lib/data/order-repo";
import { sanitizeText } from "@/lib/security/sanitize";

const registerSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone: z.string().min(6).max(20),
  vehicleType: z.enum(["bike", "scooter", "ev", "bicycle"]),
  vehicleNumber: z.string().min(2).max(30),
});

const patchSchema = z.object({
  isAvailable: z.boolean().optional(),
  currentLatitude: z.number().nullable().optional(),
  currentLongitude: z.number().nullable().optional(),
});

export async function GET() {
  const { user, error } = await requireUser(["delivery", "admin"]);
  if (error) return error;

  const partner = await getDeliveryPartnerByUserId(user.id);
  const orders = partner
    ? await listOrders({
        deliveryPartnerId: partner.id,
        availableForPickup: true,
      })
    : [];

  return NextResponse.json({ partner, orders });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(["delivery", "admin", "customer"]);
  if (error) return error;

  const body = await request.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid delivery partner profile." },
      { status: 400 }
    );
  }

  const partner = await upsertDeliveryPartner(user.id, {
    fullName: sanitizeText(parsed.data.fullName, 100),
    phone: sanitizeText(parsed.data.phone, 20),
    vehicleType: parsed.data.vehicleType,
    vehicleNumber: sanitizeText(parsed.data.vehicleNumber, 30),
    isAvailable: true,
    isVerified: true,
  });

  return NextResponse.json({ partner }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, error } = await requireUser(["delivery", "admin"]);
  if (error) return error;

  const partner = await getDeliveryPartnerByUserId(user.id);
  if (!partner) {
    return NextResponse.json(
      { error: "Delivery partner profile not found." },
      { status: 404 }
    );
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  }

  const updated = await toggleDeliveryPartnerStatus(partner.id, parsed.data);
  return NextResponse.json({ partner: updated });
}
