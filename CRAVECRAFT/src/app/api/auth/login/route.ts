import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/data/demo-store";
import {
  setDemoSessionCookie,
  verifyDemoPassword,
} from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json(
          { error: "Authentication service unavailable." },
          { status: 503 }
        );
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || "Invalid email or password." },
          { status: 401 }
        );
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      return NextResponse.json({
        user: profile
          ? {
              id: profile.id,
              email: profile.email,
              fullName: profile.full_name,
              phone: profile.phone,
              role: profile.role,
              isActive: profile.is_active,
              createdAt: profile.created_at,
              updatedAt: profile.updated_at,
            }
          : {
              id: data.user.id,
              email: data.user.email,
              fullName: data.user.user_metadata?.full_name || "",
              phone: data.user.user_metadata?.phone || "",
              role: data.user.user_metadata?.role || "customer",
              isActive: true,
            },
      });
    }

    // Demo fallback authentication
    const db = getDemoDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyDemoPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }
    if (!user.isActive) {
      return NextResponse.json(
        { error: "This account is currently suspended." },
        { status: 403 }
      );
    }

    await setDemoSessionCookie(user.id);
    const { passwordHash: _ignored, ...safeUser } = user;
    void _ignored;
    return NextResponse.json({ user: safeUser, mode: "demo" });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
