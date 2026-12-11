"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(
        data.message || "Reset instructions sent if an account exists."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="cc-card p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#102A56]">
          Reset Password
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your registered email to receive password reset instructions.
        </p>

        {message && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-[#EFF6FF] p-3 text-xs font-semibold text-[#102A56]">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#155EEF] py-3 text-sm font-bold text-white"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs">
          <Link href="/auth/login" className="font-bold text-[#155EEF]">
            ← Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
