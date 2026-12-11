import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getDemoDb, persistDemoDb } from "@/lib/data/demo-store";
import {
  DEMO_SESSION_COOKIE,
  hashDemoPassword,
  signDemoToken,
} from "@/lib/auth/session";
import {
  normalizePhoneNumber,
  OTP_CHALLENGE_COOKIE,
  verifyDemoOtp,
  verifyOtpChallengeToken,
} from "@/lib/auth/phone";
import {
  checkTwilioVerifyOtp,
  isTwilioVerifyConfigured,
} from "@/lib/auth/sms";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeText } from "@/lib/security/sanitize";

const verifyOtpSchema = z.object({
  phone: z.string().min(6).max(24),
  token: z.string().min(4).max(10),
  fullName: z.string().max(100).optional(),
  role: z.enum(["customer", "restaurant", "delivery"]).default("customer"),
});

function readCookieFromRequest(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`phone-verify:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid phone number and OTP." },
        { status: 400 }
      );
    }

    const normalized = normalizePhoneNumber(parsed.data.phone);
    if (!normalized) {
      return NextResponse.json(
        { error: "Invalid phone number format." },
        { status: 400 }
      );
    }

    const challengeCookie = readCookieFromRequest(request, OTP_CHALLENGE_COOKIE);

    if (isSupabaseConfigured() && !challengeCookie) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json(
          { error: "Authentication service unavailable." },
          { status: 503 }
        );
      }

      const { data, error } = await supabase.auth.verifyOtp({
        phone: normalized,
        token: parsed.data.token.trim(),
        type: "sms",
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || "Invalid or expired OTP." },
          { status: 401 }
        );
      }

      if (parsed.data.fullName || parsed.data.role !== "customer") {
        const admin = createSupabaseAdminClient();
        if (admin) {
          await admin
            .from("profiles")
            .update({
              ...(parsed.data.fullName
                ? { full_name: sanitizeText(parsed.data.fullName, 100) }
                : {}),
              phone: normalized,
              ...(parsed.data.role !== "customer"
                ? { role: parsed.data.role }
                : {}),
            })
            .eq("id", data.user.id);
        }
      }

      return NextResponse.json({
        user: {
          id: data.user.id,
          email: data.user.email || "",
          fullName: parsed.data.fullName || "Phone User",
          phone: normalized,
          role: parsed.data.role,
          isActive: true,
        },
        mode: "supabase",
      });
    }

    // Check Twilio Verify first when configured, else check in-memory OTP + signed challenge cookie
    let verified = false;
    if (isTwilioVerifyConfigured()) {
      const twilioCheck = await checkTwilioVerifyOtp(
        normalized,
        parsed.data.token
      );
      if (!twilioCheck.valid) {
        return NextResponse.json(
          { error: twilioCheck.reason || "Invalid or expired OTP." },
          { status: 401 }
        );
      }
      verified = true;
    } else {
      const memCheck = verifyDemoOtp(normalized, parsed.data.token);
      if (memCheck.valid) {
        verified = true;
      } else if (
        memCheck.reason === "OTP not requested or expired. Please resend." &&
        challengeCookie
      ) {
        const cookieCheck = verifyOtpChallengeToken(
          challengeCookie,
          normalized,
          parsed.data.token
        );
        if (cookieCheck.valid) {
          verified = true;
        } else {
          return NextResponse.json(
            { error: cookieCheck.reason || "Invalid OTP." },
            { status: 401 }
          );
        }
      } else {
        return NextResponse.json(
          { error: memCheck.reason || "Invalid OTP." },
          { status: 401 }
        );
      }
    }

    if (!verified) {
      return NextResponse.json({ error: "Invalid OTP." }, { status: 401 });
    }

    const db = getDemoDb();
    const digitsOnly = normalized.replace(/\D/g, "");
    let user = db.users.find(
      (u) =>
        normalizePhoneNumber(u.phone) === normalized ||
        u.phone.replace(/\D/g, "") === digitsOnly
    );

    if (!user) {
      const now = new Date().toISOString();
      const safeName = parsed.data.fullName
        ? sanitizeText(parsed.data.fullName, 100)
        : `CraveCraft User (${normalized.slice(-4)})`;
      user = {
        id: crypto.randomUUID(),
        email: `phone.${digitsOnly}@cravecraft.demo`,
        fullName: safeName,
        phone: normalized,
        role: parsed.data.role,
        isActive: true,
        passwordHash: hashDemoPassword(crypto.randomBytes(16).toString("hex")),
        createdAt: now,
        updatedAt: now,
      };
      db.users.push(user);
      persistDemoDb(db);
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "This account is currently suspended." },
        { status: 403 }
      );
    }

    const { passwordHash: _ignored, ...safeUser } = user;
    void _ignored;

    const response = NextResponse.json({ user: safeUser, mode: "instant" });
    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");
    response.cookies.set(DEMO_SESSION_COOKIE, signDemoToken(user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    // Invalidate OTP challenge cookie after successful login
    response.cookies.set(OTP_CHALLENGE_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "OTP verification failed." },
      { status: 500 }
    );
  }
}
