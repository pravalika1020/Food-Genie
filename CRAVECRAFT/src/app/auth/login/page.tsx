"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  GoogleContinueButton,
  PhoneOtpAuthForm,
} from "@/components/auth/AuthProvidersPanel";

function LoginContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const { refreshUser, notify } = useApp();

  const [authTab, setAuthTab] = useState<"email" | "phone">(
    sp.get("tab") === "email" ? "email" : "phone"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(sp.get("error"));
  const [loading, setLoading] = useState(false);

  const nextUrl = sp.get("next") || "/";

  const performLogin = async (
    loginEmail: string,
    loginPass: string,
    redirectTo?: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      await refreshUser();
      notify(`Welcome back, ${data.user?.fullName || loginEmail}!`);
      router.push(redirectTo || nextUrl);
    } catch {
      setError("Network error during sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 space-y-6">
      <div className="cc-card p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102A56]">
            Sign in to CraveCraft
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Good Food. Great Prices. Zero Hassle.
          </p>
        </div>

        {/* Continue with Google */}
        <GoogleContinueButton nextPath={nextUrl} disabled={loading} />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            or sign in with
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        {/* Segmented Tabs: Email vs Phone Number */}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F8FAFC] p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => setAuthTab("email")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${authTab === "email"
              ? "bg-white text-[#155EEF] shadow-xs"
              : "text-slate-600 hover:text-[#102A56]"
              }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Email
          </button>
          <button
            type="button"
            onClick={() => setAuthTab("phone")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${authTab === "phone"
              ? "bg-white text-[#155EEF] shadow-xs"
              : "text-slate-600 hover:text-[#102A56]"
              }`}
          >
            <Phone className="h-3.5 w-3.5" />
            Phone Number
          </button>
        </div>

        {authTab === "phone" ? (
          <PhoneOtpAuthForm mode="login" nextPath={nextUrl} />
        ) : (
          <>
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void performLogin(email, password);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#155EEF]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-600">
                    Password
                  </label>
                  <Link
                    href="/auth/reset-password"
                    className="text-xs font-semibold text-[#155EEF] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#155EEF]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#155EEF] py-3 text-sm font-bold text-white hover:bg-[#102A56] disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </>
        )}

        <p className="text-center text-xs text-slate-600 pt-1">
          New to CraveCraft?{" "}
          <Link
            href="/auth/register"
            className="font-bold text-[#155EEF] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center text-xs text-slate-600">
        Partner Restaurant or Delivery Rider?{" "}
        <Link
          href="/auth/register"
          className="font-bold text-[#155EEF] hover:underline"
        >
          Register or Sign In with Partner Account →
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96" />}>
      <LoginContent />
    </Suspense>
  );
}
