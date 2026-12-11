import crypto from "crypto";

export const OTP_CHALLENGE_COOKIE = "cc_otp_challenge";

function getOtpSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    "cravecraft-dev-fallback-session-secret-change-me"
  );
}

/**
 * Normalizes Indian 10/11/12-digit mobile numbers or international E.164 phone numbers.
 * Returns null if invalid.
 */
export function normalizePhoneNumber(raw: string): string | null {
  const cleaned = raw.replace(/[\s().-]/g, "").trim();
  if (!cleaned) return null;

  // 10-digit Indian mobile number (starts with 6-9)
  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }

  // 11-digit Indian number with leading 0 (e.g. 09876543210)
  if (/^0[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned.slice(1)}`;
  }

  // 12-digit Indian number without leading + (e.g. 919876543210)
  if (/^91[6-9]\d{9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }

  // Already has +91 and 10 digits
  if (/^\+91[6-9]\d{9}$/.test(cleaned)) {
    return cleaned;
  }

  // Generic E.164 (+ followed by 8 to 15 digits)
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) {
    return cleaned;
  }

  return null;
}

export function sanitizeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/";
  }
  return next;
}

interface OtpRecord {
  code: string;
  expiresAt: number;
  attempts: number;
}

declare global {
  var __cravecraftDemoOtps: Map<string, OtpRecord> | undefined;
}

function getOtpMap(): Map<string, OtpRecord> {
  if (!globalThis.__cravecraftDemoOtps) {
    globalThis.__cravecraftDemoOtps = new Map<string, OtpRecord>();
  }
  return globalThis.__cravecraftDemoOtps;
}

export function issueDemoOtp(phone: string): string {
  const code = String(crypto.randomInt(100000, 999999));
  getOtpMap().set(phone, {
    code,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    attempts: 0,
  });
  return code;
}

export function verifyDemoOtp(
  phone: string,
  token: string
): { valid: boolean; reason?: string } {
  const map = getOtpMap();
  const record = map.get(phone);
  if (!record) {
    return { valid: false, reason: "OTP not requested or expired. Please resend." };
  }
  if (Date.now() > record.expiresAt) {
    map.delete(phone);
    return { valid: false, reason: "OTP expired. Please request a new code." };
  }
  if (record.attempts >= 5) {
    map.delete(phone);
    return {
      valid: false,
      reason: "Too many incorrect attempts. Please request a new OTP.",
    };
  }
  record.attempts += 1;

  if (record.code !== token.trim()) {
    return { valid: false, reason: "Invalid OTP code. Please try again." };
  }

  map.delete(phone);
  return { valid: true };
}

/**
 * Stateless HMAC-signed OTP challenge cookie so OTP verification works reliably
 * across Next.js route workers, dev hot-reloads, and serverless invocations.
 */
export function createOtpChallengeToken(
  phone: string,
  code: string,
  ttlMs = 5 * 60 * 1000
): string {
  const expiresAt = Date.now() + ttlMs;
  const nonce = crypto.randomBytes(6).toString("hex");
  const digest = crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${phone}:${code.trim()}:${expiresAt}:${nonce}`)
    .digest("hex");
  return `${Buffer.from(phone).toString("base64url")}.${expiresAt}.${nonce}.${digest}`;
}

export function verifyOtpChallengeToken(
  challengeToken: string | undefined,
  phone: string,
  userOtp: string
): { valid: boolean; reason?: string } {
  if (!challengeToken) {
    return { valid: false, reason: "OTP not requested or expired. Please resend." };
  }
  const parts = challengeToken.split(".");
  if (parts.length !== 4) {
    return { valid: false, reason: "Invalid OTP session. Please resend OTP." };
  }
  const [phoneB64, expStr, nonce, sig] = parts;
  let tokenPhone = "";
  try {
    tokenPhone = Buffer.from(phoneB64, "base64url").toString("utf8");
  } catch {
    return { valid: false, reason: "Invalid OTP session." };
  }
  if (tokenPhone !== phone) {
    return { valid: false, reason: "Phone number mismatch. Please resend OTP." };
  }
  const expiresAt = Number(expStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return { valid: false, reason: "OTP expired. Please request a new code." };
  }
  const expected = crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${phone}:${userOtp.trim()}:${expiresAt}:${nonce}`)
    .digest("hex");
  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { valid: false, reason: "Invalid OTP code. Please try again." };
    }
    return { valid: true };
  } catch {
    return { valid: false, reason: "Invalid OTP code. Please try again." };
  }
}
