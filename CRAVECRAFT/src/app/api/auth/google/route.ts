import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { getDemoDb, persistDemoDb } from "@/lib/data/demo-store";
import { hashDemoPassword, setDemoSessionCookie } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const demoGoogleSchema = z.object({
  role: z.enum(["customer", "restaurant", "delivery"]).default("customer"),
});

/**
 * Demo-mode fallback for "Continue with Google" when Supabase OAuth is not configured.
 * In Supabase mode, the client invokes `supabase.auth.signInWithOAuth({ provider: "google" })`
 * which completes at `/auth/callback`.
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`google-demo:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  if (isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Use Supabase OAuth redirect flow when Supabase is configured.",
      },
      { status: 400 }
    );
  }

  let role: "customer" | "restaurant" | "delivery" = "customer";
  try {
    const body = await request.json();
    const parsed = demoGoogleSchema.safeParse(body);
    if (parsed.success) role = parsed.data.role;
  } catch {
    // optional JSON body
  }

  const db = getDemoDb();
  const demoEmail =
    role === "customer"
      ? "google.customer@cravecraft.demo"
      : `google.${role}@cravecraft.demo`;

  let user = db.users.find((u) => u.email === demoEmail);
  if (!user) {
    const now = new Date().toISOString();
    user = {
      id: crypto.randomUUID(),
      email: demoEmail,
      fullName: "CraveCraft Google User",
      phone: "+91 98765 00001",
      role,
      isActive: true,
      passwordHash: hashDemoPassword(crypto.randomBytes(16).toString("hex")),
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(user);
    persistDemoDb(db);
  }

  await setDemoSessionCookie(user.id);
  const { passwordHash: _ignored, ...safeUser } = user;
  void _ignored;
  return NextResponse.json({ user: safeUser, mode: "demo", provider: "google" });
}
