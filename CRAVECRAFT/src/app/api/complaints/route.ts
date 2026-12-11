import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import {
  createComplaint,
  getOrderById,
  listComplaints,
  updateComplaint,
} from "@/lib/data/order-repo";
import { sanitizeText } from "@/lib/security/sanitize";

const createSchema = z.object({
  orderId: z.string().min(1),
  subject: z.string().min(3).max(120),
  description: z.string().min(5).max(500),
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["open", "in_review", "resolved", "refunded"]),
  adminNote: z.string().max(400).optional().nullable(),
});

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const complaints =
    user.role === "admin"
      ? await listComplaints()
      : await listComplaints(user.id);
  return NextResponse.json({ complaints });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid subject and description." },
      { status: 400 }
    );
  }

  const order = await getOrderById(parsed.data.orderId);
  if (!order || order.customerId !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const complaint = await createComplaint({
    orderId: order.id,
    orderNumber: order.orderNumber,
    userId: user.id,
    userName: user.fullName || user.email,
    subject: sanitizeText(parsed.data.subject, 120),
    description: sanitizeText(parsed.data.description, 500),
  });

  return NextResponse.json({ complaint }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { error } = await requireUser(["admin"]);
  if (error) return error;

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid complaint update." },
      { status: 400 }
    );
  }

  const updated = await updateComplaint(parsed.data.id, {
    status: parsed.data.status,
    adminNote: parsed.data.adminNote
      ? sanitizeText(parsed.data.adminNote, 400)
      : null,
  });

  return NextResponse.json({ complaint: updated });
}
