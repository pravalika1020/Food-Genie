import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb, persistDemoDb } from "@/lib/data/demo-store";
import {
  hashDemoPassword,
  setDemoSessionCookie,
} from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeText } from "@/lib/security/sanitize";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters."),
  fullName: z.string().min(2).max(100),
  phone: z.string().min(6).max(20),
  role: z.enum(["customer", "restaurant", "delivery"]).default("customer"),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid registration details.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const fullName = sanitizeText(parsed.data.fullName, 100);
    const phone = sanitizeText(parsed.data.phone, 20);
    const role = parsed.data.role;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json(
          { error: "Authentication service unavailable." },
          { status: 503 }
        );
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: fullName,
            phone,
            role,
          },
        },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({
        user: data.user
          ? {
              id: data.user.id,
              email,
              fullName,
              phone,
              role,
              isActive: true,
            }
          : null,
        requiresEmailVerification: !data.session,
      });
    }

    // Demo fallback registration
    const db = getDemoDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const newUser = {
      id: crypto.randomUUID(),
      email,
      fullName,
      phone,
      role,
      isActive: true,
      passwordHash: hashDemoPassword(parsed.data.password),
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(newUser);
    persistDemoDb(db);
    await setDemoSessionCookie(newUser.id);

    const { passwordHash: _ignored, ...safeUser } = newUser;
    void _ignored;
    return NextResponse.json({ user: safeUser, mode: "demo" }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Registration failed." },
      { status: 500 }
    );
  }
}
