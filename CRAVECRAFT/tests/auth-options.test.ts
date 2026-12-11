import { describe, expect, it, vi } from "vitest";
import {
  createOtpChallengeToken,
  issueDemoOtp,
  normalizePhoneNumber,
  OTP_CHALLENGE_COOKIE,
  sanitizeNextPath,
  verifyDemoOtp,
  verifyOtpChallengeToken,
} from "@/lib/auth/phone";
import { POST as sendOtpRoute } from "@/app/api/auth/phone/send-otp/route";
import { POST as verifyOtpRoute } from "@/app/api/auth/phone/verify-otp/route";

describe("Phone OTP & Google OAuth Auth Helpers", () => {
  it("normalizes Indian 10/11/12-digit and E.164 phone numbers", () => {
    expect(normalizePhoneNumber("9876543210")).toBe("+919876543210");
    expect(normalizePhoneNumber("09876543210")).toBe("+919876543210");
    expect(normalizePhoneNumber("919876543210")).toBe("+919876543210");
    expect(normalizePhoneNumber("+91 98765 43210")).toBe("+919876543210");
    expect(normalizePhoneNumber("+14155552671")).toBe("+14155552671");
    expect(normalizePhoneNumber("12345")).toBeNull();
    expect(normalizePhoneNumber("invalid")).toBeNull();
  });

  it("issues and verifies a 6-digit OTP and invalidates after use", () => {
    const phone = "+919876543210";
    const otp = issueDemoOtp(phone);
    expect(otp).toMatch(/^\d{6}$/);

    const wrong = verifyDemoOtp(phone, "000000");
    expect(wrong.valid).toBe(false);

    const right = verifyDemoOtp(phone, otp);
    expect(right.valid).toBe(true);

    // Replay of same OTP must fail
    const replay = verifyDemoOtp(phone, otp);
    expect(replay.valid).toBe(false);
  });

  it("verifies stateless HMAC OTP challenge tokens across workers", () => {
    const phone = "+919876543210";
    const token = createOtpChallengeToken(phone, "456789");
    expect(verifyOtpChallengeToken(token, phone, "456789").valid).toBe(true);
    expect(verifyOtpChallengeToken(token, phone, "111111").valid).toBe(false);
    expect(verifyOtpChallengeToken(token, "+919000000000", "456789").valid).toBe(
      false
    );
  });

  it("generates and verifies mobile OTP end-to-end via API routes even across cold workers", async () => {
    const sendReq = new Request("http://localhost/api/auth/phone/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: "09876543219" }),
    });
    const sendRes = await sendOtpRoute(sendReq);
    expect(sendRes.status).toBe(200);
    const sendJson = await sendRes.json();
    expect(sendJson.ok).toBe(true);
    expect(sendJson.phone).toBe("+919876543219");
    expect(sendJson.otpCode).toMatch(/^\d{6}$/);

    const challengeCookie = sendRes.cookies.get(OTP_CHALLENGE_COOKIE)?.value;
    expect(challengeCookie).toBeTruthy();

    // Simulate serverless worker boundary where in-memory map was reset
    globalThis.__cravecraftDemoOtps?.clear();

    const verifyReq = new Request("http://localhost/api/auth/phone/verify-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: `${OTP_CHALLENGE_COOKIE}=${encodeURIComponent(challengeCookie!)}`,
      },
      body: JSON.stringify({
        phone: sendJson.phone,
        token: sendJson.otpCode,
        fullName: "Ravi Kumar",
      }),
    });
    const verifyRes = await verifyOtpRoute(verifyReq);
    expect(verifyRes.status).toBe(200);
    const verifyJson = await verifyRes.json();
    expect(verifyJson.user.phone).toBe("+919876543219");
    expect(verifyRes.cookies.get("cc_demo_session")?.value).toBeTruthy();
  });

  it("dispatches real-time SMS OTP via Twilio without exposing OTP in JSON when configured", async () => {
    process.env.TWILIO_ACCOUNT_SID = "ACtest123";
    process.env.TWILIO_AUTH_TOKEN = "auth_test_123";
    process.env.TWILIO_PHONE_NUMBER = "+15551234567";

    let capturedBody = "";
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (_input, init) => {
        capturedBody = String(init?.body ?? "");
        return new Response(JSON.stringify({ sid: "SM123" }), { status: 201 });
      });

    try {
      const sendReq = new Request("http://localhost/api/auth/phone/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: "9876543218" }),
      });
      const sendRes = await sendOtpRoute(sendReq);
      expect(sendRes.status).toBe(200);
      const sendJson = await sendRes.json();
      expect(sendJson.mode).toBe("sms");
      expect(sendJson.provider).toBe("twilio");
      expect(sendJson.otpCode).toBeUndefined();
      expect(sendJson.demoOtpHint).toBeUndefined();

      const otpMatch = capturedBody.match(/verification\+OTP\+is\+(\d{6})/i);
      expect(otpMatch?.[1]).toMatch(/^\d{6}$/);

      const challengeCookie = sendRes.cookies.get(OTP_CHALLENGE_COOKIE)?.value;
      expect(challengeCookie).toBeTruthy();

      const verifyReq = new Request(
        "http://localhost/api/auth/phone/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            cookie: `${OTP_CHALLENGE_COOKIE}=${encodeURIComponent(challengeCookie!)}`,
          },
          body: JSON.stringify({
            phone: sendJson.phone,
            token: otpMatch![1],
          }),
        }
      );
      const verifyRes = await verifyOtpRoute(verifyReq);
      expect(verifyRes.status).toBe(200);
    } finally {
      fetchSpy.mockRestore();
      delete process.env.TWILIO_ACCOUNT_SID;
      delete process.env.TWILIO_AUTH_TOKEN;
      delete process.env.TWILIO_PHONE_NUMBER;
    }
  });

  it("supports Twilio Verify and Fast2SMS real-time OTP dispatch cleanly", async () => {
    process.env.TWILIO_ACCOUNT_SID = "ACtest123";
    process.env.TWILIO_AUTH_TOKEN = "auth_test_123";
    process.env.TWILIO_VERIFY_SERVICE_SID = "VAtest123";

    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input) => {
        const url = String(input);
        if (url.includes("/Verifications")) {
          return new Response(JSON.stringify({ status: "pending" }), {
            status: 201,
          });
        }
        return new Response(
          JSON.stringify({ status: "approved", valid: true }),
          { status: 200 }
        );
      });

    try {
      const sendRes = await sendOtpRoute(
        new Request("http://localhost/api/auth/phone/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: "9876543217" }),
        })
      );
      expect(sendRes.status).toBe(200);
      const sendJson = await sendRes.json();
      expect(sendJson.provider).toBe("twilio_verify");
      expect(sendJson.otpCode).toBeUndefined();

      const verifyRes = await verifyOtpRoute(
        new Request("http://localhost/api/auth/phone/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: sendJson.phone, token: "654321" }),
        })
      );
      expect(verifyRes.status).toBe(200);
    } finally {
      spy.mockRestore();
      delete process.env.TWILIO_ACCOUNT_SID;
      delete process.env.TWILIO_AUTH_TOKEN;
      delete process.env.TWILIO_VERIFY_SERVICE_SID;
    }

    process.env.FAST2SMS_API_KEY = "fast2sms_test_key";
    const fastSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ return: true }), { status: 200 }));
    try {
      const fastRes = await sendOtpRoute(
        new Request("http://localhost/api/auth/phone/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: "9876543216" }),
        })
      );
      expect(fastRes.status).toBe(200);
      const fastJson = await fastRes.json();
      expect(fastJson.provider).toBe("fast2sms");
      expect(fastJson.otpCode).toBeUndefined();
    } finally {
      fastSpy.mockRestore();
      delete process.env.FAST2SMS_API_KEY;
    }
  });

  it("prevents open redirects in OAuth callback next parameter", () => {
    expect(sanitizeNextPath("/checkout")).toBe("/checkout");
    expect(sanitizeNextPath("https://evil.com")).toBe("/");
    expect(sanitizeNextPath("//evil.com")).toBe("/");
    expect(sanitizeNextPath(null)).toBe("/");
  });
});
