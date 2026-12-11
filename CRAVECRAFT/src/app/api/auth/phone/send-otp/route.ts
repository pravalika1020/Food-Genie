import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  createOtpChallengeToken,
  issueDemoOtp,
  normalizePhoneNumber,
  OTP_CHALLENGE_COOKIE,
} from "@/lib/auth/phone";
import {
  getActiveSmsProvider,
  isSmsGatewayConfigured,
  isTwilioVerifyConfigured,
  sendRealTimeSmsOtp,
  startTwilioVerifyOtp,
} from "@/lib/auth/sms";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const sendOtpSchema = z.object({
  phone: z.string().min(6).max(24),
});

function buildSignedChallengeCookieResponse(
  request: Request,
  payload: Record<string, unknown>,
  normalizedPhone: string,
  code: string
) {
  const challengeToken = createOtpChallengeToken(normalizedPhone, code);
  const response = NextResponse.json(payload);
  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  response.cookies.set(OTP_CHALLENGE_COOKIE, challengeToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 5,
  });

  return response;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`phone-otp:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many OTP requests. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid mobile number." },
        { status: 400 }
      );
    }

    const normalized = normalizePhoneNumber(parsed.data.phone);
    if (!normalized) {
      return NextResponse.json(
        {
          error:
            "Invalid phone number. Enter a 10-digit Indian mobile number (e.g. 9876543210 or 09876543210) or international format (+919876543210).",
        },
        { status: 400 }
      );
    }

    // 1. Real-time Twilio Verify API (never exposes code in JSON)
    if (isTwilioVerifyConfigured()) {
      const verifyRes = await startTwilioVerifyOtp(normalized);
      if (!verifyRes.delivered) {
        return NextResponse.json(
          { error: verifyRes.error || "Unable to deliver SMS OTP right now." },
          { status: 502 }
        );
      }
      return NextResponse.json({
        ok: true,
        phone: normalized,
        mode: "sms",
        provider: "twilio_verify",
        smsProviderConfigured: true,
        message: `Real-time OTP sent via SMS to ${normalized}. Please enter the code received on your phone.`,
      });
    }

    // 2. Real-time SMS OTP via configured Twilio SMS / Fast2SMS / MSG91 gateway
    if (isSmsGatewayConfigured()) {
      const code = issueDemoOtp(normalized);
      const smsRes = await sendRealTimeSmsOtp(normalized, code);
      if (!smsRes.delivered) {
        return NextResponse.json(
          { error: smsRes.error || "Unable to deliver SMS OTP right now." },
          { status: 502 }
        );
      }

      return buildSignedChallengeCookieResponse(
        request,
        {
          ok: true,
          phone: normalized,
          mode: "sms",
          provider: smsRes.provider ?? getActiveSmsProvider(),
          smsProviderConfigured: true,
          message: `Real-time OTP sent via SMS to ${normalized}. Please check your phone.`,
        },
        normalized,
        code
      );
    }

    // 3. Real-time OTP via Supabase Auth when Supabase Phone Auth is enabled
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createSupabaseServerClient();
        if (supabase) {
          const { error } = await supabase.auth.signInWithOtp({
            phone: normalized,
          });

          if (!error) {
            return NextResponse.json({
              ok: true,
              phone: normalized,
              mode: "supabase",
              smsProviderConfigured: true,
              message: `Real-time OTP sent via SMS to ${normalized}.`,
            });
          }
          if (process.env.SUPABASE_PHONE_OTP_ENABLED === "true") {
            return NextResponse.json({ error: error.message }, { status: 400 });
          }
        }
      } catch {
        if (process.env.SUPABASE_PHONE_OTP_ENABLED === "true") {
          return NextResponse.json(
            { error: "Unable to send Supabase SMS OTP." },
            { status: 503 }
          );
        }
      }
    }

    // 4. Local verification fallback when SMS carrier credentials are absent
    const code = issueDemoOtp(normalized);
    return buildSignedChallengeCookieResponse(
      request,
      {
        ok: true,
        phone: normalized,
        mode: "local_preview",
        smsProviderConfigured: false,
        otpCode: code,
        demoOtpHint: code,
        message: `Instant 6-digit OTP ${code} generated for ${normalized}.`,
      },
      normalized,
      code
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to send OTP right now." },
      { status: 500 }
    );
  }
}
