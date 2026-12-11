"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  GoogleContinueButton,
  PhoneOtpAuthForm,
} from "@/components/auth/AuthProvidersPanel";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, notify } = useApp();

  const [authTab, setAuthTab] = useState<"email" | "phone">("email");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "customer" as "customer" | "restaurant" | "delivery",
  });
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const roleRedirect =
    form.role === "restaurant"
      ? "/restaurant-dashboard"
      : form.role === "delivery"
        ? "/delivery-dashboard"
        : "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      if (data.requiresEmailVerification) {
        setMessage(
          "Account created! Please check your email to verify your address before signing in."
        );
        return;
      }
      await refreshUser();
      notify("Welcome to CraveCraft!");
      router.push(roleRedirect);
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="cc-card p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102A56]">
            Create Your CraveCraft Account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Crave More. Spend Less. Order Smart.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Account Type
          </label>
          <select
            value={form.role}
            onChange={(e) =>
              setForm({
                ...form,
                role: e.target.value as "customer" | "restaurant" | "delivery",
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold"
          >
            <option value="customer">Customer (Order Food)</option>
            <option value="restaurant">
              Restaurant Partner (Manage Menu & Orders)
            </option>
            <option value="delivery">
              Delivery Partner (Deliver & Earn)
            </option>
          </select>
        </div>

        {/* Continue with Google */}
        <GoogleContinueButton
          role={form.role}
          nextPath={roleRedirect}
          disabled={loading}
        />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            or register with
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        {/* Email vs Phone Number tabs */}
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
          <PhoneOtpAuthForm
            mode="register"
            role={form.role}
            nextPath={roleRedirect}
            fullName={form.fullName}
          />
        ) : (
          <>
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}
            {message && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Phone Number
                </label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#155EEF] py-3 text-sm font-bold text-white hover:bg-[#102A56] disabled:opacity-50"
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>
          </>
        )}

        <p className="text-center text-xs text-slate-600 pt-1">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-bold text-[#155EEF] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
