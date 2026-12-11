import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { createAddress, listAddresses } from "@/lib/data/order-repo";
import { validateIndianAddressInput } from "@/lib/locations/address-validation";

const addressSchema = z.object({
  label: z.string().min(1).max(30).default("Home"),
  recipientName: z.string().min(2).max(100),
  phone: z.string().min(8).max(20),
  line1: z.string().min(6).max(200),
  line2: z.string().max(150).optional().nullable(),
  landmark: z.string().max(150).optional().nullable(),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian pincode"),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;
  const addresses = await listAddresses(user.id);
  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid address." },
        { status: 400 }
      );
    }

    const checked = validateIndianAddressInput(parsed.data);
    if (!checked.valid) {
      return NextResponse.json({ error: checked.error }, { status: 400 });
    }

    const address = await createAddress(user.id, {
      ...checked.data,
      isDefault: parsed.data.isDefault,
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to save address." },
      { status: 500 }
    );
  }
}
