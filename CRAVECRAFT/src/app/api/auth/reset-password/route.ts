import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/data/demo-store";

const resetSchema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const redirectTo = `${
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
        }/auth/login`;
        await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      }
      return NextResponse.json({
        ok: true,
        message:
          "If an account exists for that email, a password reset link has been sent.",
      });
    }

    const exists = getDemoDb().users.some(
      (u) => u.email.toLowerCase() === email
    );
    return NextResponse.json({
      ok: true,
      message: exists
        ? "Password reset instructions have been prepared for your account email."
        : "If an account exists for that email, a password reset link has been sent.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset." },
      { status: 500 }
    );
  }
}
