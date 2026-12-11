import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { Profile, UserRole } from "@/types/domain";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/data/demo-store";

export const DEMO_SESSION_COOKIE = "cc_demo_session";

function getSessionSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    "cravecraft-dev-fallback-session-secret-change-me"
  );
}

export function signDemoToken(userId: string): string {
  const payload = `${userId}.${Date.now()}`;
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyDemoToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, issuedAt, sig] = parts;
  const payload = `${userId}.${issuedAt}`;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    return userId;
  } catch {
    return null;
  }
}

export function hashDemoPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyDemoPassword(password: string, stored: string): boolean {
  if (!stored.startsWith("scrypt:")) {
    return password === stored;
  }
  const [, salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(
    Buffer.from(hash, "hex"),
    Buffer.from(derived, "hex")
  );
}

export async function getCurrentUser(): Promise<Profile | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return {
        id: user.id,
        email: user.email || "",
        fullName:
          (user.user_metadata?.full_name as string) ||
          (user.user_metadata?.name as string) ||
          "",
        phone:
          user.phone || (user.user_metadata?.phone as string) || "",
        avatarUrl: (user.user_metadata?.avatar_url as string) || null,
        role:
          ((user.user_metadata?.role as UserRole) || "customer") ?? "customer",
        isActive: true,
        createdAt: user.created_at,
        updatedAt: user.created_at,
      };
    }

    return {
      id: profile.id,
      email: profile.email || "",
      fullName: profile.full_name,
      phone: profile.phone,
      role: profile.role as UserRole,
      avatarUrl: profile.avatar_url,
      isActive: profile.is_active,
      createdAt: profile.created_at,
      updatedAt: profile.updated_at,
    };
  }

  // Demo mode session cookie
  const cookieStore = await cookies();
  const token = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  if (!token) return null;
  const userId = verifyDemoToken(token);
  if (!userId) return null;

  const db = getDemoDb();
  const found = db.users.find((u) => u.id === userId && u.isActive);
  if (!found) return null;

  const { passwordHash: _ignored, ...safeProfile } = found;
  void _ignored;
  return safeProfile;
}

export async function setDemoSessionCookie(userId: string) {
  const cookieStore = await cookies();
  const token = signDemoToken(userId);
  cookieStore.set(DEMO_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearDemoSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_SESSION_COOKIE);
}

export async function requireUser(allowedRoles?: UserRole[]): Promise<
  | { user: Profile; error: null }
  | { user: null; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }

  if (!user.isActive) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Account is deactivated. Contact support." },
        { status: 403 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Insufficient permissions for this resource." },
        { status: 403 }
      ),
    };
  }

  return { user, error: null };
}
