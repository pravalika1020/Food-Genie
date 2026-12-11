"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, Smartphone } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useApp } from "@/context/AppContext";

export function GoogleContinueButton({
  role = "customer",
  nextPath = "/",
  disabled = false,
}: {
  role?: "customer" | "restaurant" | "delivery";
  nextPath?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const { appMode, refreshUser, notify } = useApp();
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      if (appMode === "supabase") {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) {
          notify("Supabase client unavailable.", "error");
          return;
        }
        const safeNext =
          nextPath.startsWith("/") && !nextPath.startsWith("//")
            ? nextPath
            : "/";
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
              safeNext
            )}`,
          },
        });
        if (error) {
          notify(error.message || "Google sign-in failed.", "error");
        }
        return;
      }

      // Demo fallback mode
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Google sign-in failed.", "error");
        return;
      }
      await refreshUser();
      notify(`Welcome, ${data.user?.fullName || "CraveCraft User"}!`);
      router.push(nextPath);
    } catch {
      notify("Unable to connect to Google sign-in.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={() => void handleGoogleSignIn()}
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-[#172554] shadow-2xs hover:bg-slate-50 hover:border-[#155EEF] disabled:opacity-50 transition"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
        />
      </svg>
      <span>{loading ? "Connecting to Google..." : "Continue with Google"}</span>
    </button>
  );
}

export function PhoneOtpAuthForm({
  mode = "login",
  role = "customer",
  nextPath = "/",
  fullName = "",
}: {
  mode?: "login" | "register";
  role?: "customer" | "restaurant" | "delivery";
  nextPath?: string;
  fullName?: string;
}) {
  const router = useRouter();
  const { refreshUser, notify } = useApp();

  const [phone, setPhone] = useState("");
  const [normalizedPhone, setNormalizedPhone] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [nameInput, setNameInput] = useState(fullName);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [expiresInSec, setExpiresInSec] = useState(0);
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (resendCooldown <= 0 && expiresInSec <= 0) return;
    const t = setInterval(() => {
      setResendCooldown((c) => (c > 0 ? c - 1 : 0));
      setExpiresInSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [resendCooldown, expiresInSec]);

  const dispatchLocalOtpNotification = (targetPhone: string, code: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const show = () => {
      try {
        new Notification("CraveCraft Login OTP", {
          body: `Your 6-digit verification code for ${targetPhone} is ${code}`,
        });
      } catch {
        // ignore notification errors
      }
    };
    if (Notification.permission === "granted") {
      show();
    } else if (Notification.permission === "default") {
      void Notification.requestPermission().then((perm) => {
        if (perm === "granted") show();
      });
    }
  };

  const requestOtpForNumber = async (targetPhone: string) => {
    setLoading(true);
    setError(null);
    setStatusMessage(null);
    setGeneratedOtp(null);
    try {
      const res = await fetch("/api/auth/phone/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: targetPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send OTP.");
        return;
      }
      const code = data.otpCode || data.demoOtpHint || null;
      setNormalizedPhone(data.phone);
      setDeliveryMode(data.mode || null);
      setStatusMessage(data.message || `OTP ready for ${data.phone}`);
      setResendCooldown(30);
      setExpiresInSec(300);
      if (code) {
        setGeneratedOtp(code);
        dispatchLocalOtpNotification(data.phone, code);
      }
      if (data.mode === "sms" || data.mode === "supabase") {
        notify(`Real-time SMS OTP sent to ${data.phone}`);
      } else if (code) {
        notify(`CraveCraft OTP for ${data.phone}: ${code}`);
      } else {
        notify(`Verification OTP generated for ${data.phone}`);
      }
      setTimeout(() => otpInputRefs.current[0]?.focus(), 50);
    } catch {
      setError("Network error while sending OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpDigitChange = (index: number, rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, "");
    if (!digitsOnly) {
      const chars = otp.padEnd(6, " ").split("");
      chars[index] = "";
      setOtp(chars.join("").replace(/\s/g, ""));
      return;
    }
    if (digitsOnly.length > 1) {
      const merged = digitsOnly.slice(0, 6);
      setOtp(merged);
      const nextIdx = Math.min(5, merged.length - 1);
      otpInputRefs.current[nextIdx]?.focus();
      return;
    }
    const nextDigits = Array.from({ length: 6 }, (_, i) =>
      i === index ? digitsOnly : otp[i] || ""
    );
    const joined = nextDigits.join("").slice(0, 6);
    setOtp(joined);
    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (pasted) {
      e.preventDefault();
      setOtp(pasted);
      const focusIdx = Math.min(5, Math.max(0, pasted.length - 1));
      otpInputRefs.current[focusIdx]?.focus();
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestOtpForNumber(phone);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/phone/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalizedPhone || phone,
          token: otp,
          fullName: nameInput.trim() || undefined,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "OTP verification failed.");
        return;
      }
      await refreshUser();
      notify(`Welcome, ${data.user?.fullName || normalizedPhone}!`);
      router.push(nextPath);
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {statusMessage && (
        <div
          className={`rounded-xl border px-3.5 py-3 text-xs font-semibold space-y-2 ${
            deliveryMode === "sms" || deliveryMode === "supabase"
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : "border-blue-200 bg-[#EFF6FF] text-[#102A56]"
          }`}
        >
          <p>{statusMessage}</p>
          {generatedOtp && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-blue-200 px-3 py-2">
              <span className="font-bold text-[#102A56]">
                OTP Code:{" "}
                <strong className="tracking-widest text-[#155EEF] text-sm">
                  {generatedOtp}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setOtp(generatedOtp)}
                className="rounded-lg bg-[#155EEF] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#102A56]"
              >
                Auto-fill OTP
              </button>
            </div>
          )}
        </div>
      )}

      {!normalizedPhone ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Full Name
              </label>
              <input
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#155EEF]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Phone Number
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 focus-within:border-[#155EEF]">
              <Phone className="h-4 w-4 text-[#155EEF] shrink-0" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210 or 9876543210"
                className="w-full bg-transparent text-sm text-[#172554] outline-none"
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              10-digit Indian numbers default to +91, or enter full country code.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#155EEF] py-3 text-sm font-bold text-white hover:bg-[#102A56] disabled:opacity-50"
          >
            <Smartphone className="h-4 w-4" />
            {loading ? "Sending OTP..." : "Send Verification OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-600">
                Enter 6-Digit OTP for {normalizedPhone}
              </label>
              <button
                type="button"
                onClick={() => {
                  setNormalizedPhone(null);
                  setOtp("");
                  setGeneratedOtp(null);
                  setDeliveryMode(null);
                  setStatusMessage(null);
                  setResendCooldown(0);
                  setExpiresInSec(0);
                }}
                className="text-xs font-bold text-[#155EEF] hover:underline"
              >
                Change number
              </button>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {Array.from({ length: 6 }, (_, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpInputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={idx === 0 ? "one-time-code" : "off"}
                  aria-label={`OTP digit ${idx + 1}`}
                  maxLength={6}
                  value={otp[idx] ?? ""}
                  onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white text-center text-lg font-extrabold text-[#102A56] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-blue-100"
                />
              ))}
            </div>
            {expiresInSec > 0 && (
              <p className="mt-2 text-center text-[11px] text-slate-500">
                OTP expires in{" "}
                <span className="font-bold text-[#102A56]">
                  {Math.floor(expiresInSec / 60)}:
                  {String(expiresInSec % 60).padStart(2, "0")}
                </span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || otp.trim().length < 4}
            className="w-full rounded-xl bg-[#16A34A] py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify & Sign In"}
          </button>

          <div className="text-center">
            {resendCooldown > 0 ? (
              <span className="text-xs font-semibold text-slate-500">
                Resend OTP available in {resendCooldown}s
              </span>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  void requestOtpForNumber(normalizedPhone || phone)
                }
                className="text-xs font-bold text-[#155EEF] hover:underline disabled:opacity-50"
              >
                Didn&apos;t receive it? Resend OTP
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
