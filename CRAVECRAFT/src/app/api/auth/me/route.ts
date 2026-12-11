import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import { updateProfile } from "@/lib/data/order-repo";
import { sanitizeText } from "@/lib/security/sanitize";

const updateSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  phone: z.string().min(6).max(20).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateProfile(user.id, {
      ...(parsed.data.fullName
        ? { fullName: sanitizeText(parsed.data.fullName, 100) }
        : {}),
      ...(parsed.data.phone
        ? { phone: sanitizeText(parsed.data.phone, 20) }
        : {}),
    });

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
