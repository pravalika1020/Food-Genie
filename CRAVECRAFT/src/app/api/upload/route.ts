import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function POST(request: Request) {
  const { error } = await requireUser(["restaurant", "admin"]);
  if (error) return error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WEBP images are supported." },
        { status: 400 }
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be 2MB or smaller." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient();
      if (admin) {
        const ext = file.type.split("/")[1] || "jpg";
        const path = `menu/${Date.now()}-${crypto.randomUUID()}.${ext}`;
        const { error: uploadErr } = await admin.storage
          .from("food-images")
          .upload(path, buffer, {
            contentType: file.type,
            upsert: false,
          });
        if (!uploadErr) {
          const { data } = admin.storage
            .from("food-images")
            .getPublicUrl(path);
          return NextResponse.json({ url: data.publicUrl, mode: "supabase" });
        }
      }
    }

    // Demo fallback: base64 data URL (capped at 2MB)
    const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
    return NextResponse.json({ url: dataUrl, mode: "demo" });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}
