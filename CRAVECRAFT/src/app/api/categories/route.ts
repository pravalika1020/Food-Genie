import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import {
  createCategory,
  listCategories,
  updateCategory,
} from "@/lib/data/catalog-repo";
import { sanitizeText } from "@/lib/security/sanitize";

const createSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(300).default(""),
  imageUrl: z.string().default(""),
  sortOrder: z.number().int().optional(),
});

const patchSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(80).optional(),
  description: z.string().max(300).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("includeInactive") === "true";
  const user = includeInactive ? await getCurrentUser() : null;
  const categories = await listCategories(
    includeInactive && user?.role === "admin"
  );
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const { error } = await requireUser(["admin"]);
  if (error) return error;

  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid category data." },
      { status: 400 }
    );
  }

  const category = await createCategory({
    name: sanitizeText(parsed.data.name, 80),
    description: sanitizeText(parsed.data.description, 300),
    imageUrl:
      parsed.data.imageUrl ||
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    sortOrder: parsed.data.sortOrder,
  });
  return NextResponse.json({ category }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { error } = await requireUser(["admin"]);
  if (error) return error;

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid category update." },
      { status: 400 }
    );
  }

  const updated = await updateCategory(parsed.data.id, parsed.data);
  if (!updated) {
    return NextResponse.json(
      { error: "Category not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ category: updated });
}
