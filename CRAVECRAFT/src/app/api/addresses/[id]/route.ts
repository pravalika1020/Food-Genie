import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { deleteAddress } from "@/lib/data/order-repo";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await context.params;
  const ok = await deleteAddress(user.id, id);
  return NextResponse.json({ ok });
}
