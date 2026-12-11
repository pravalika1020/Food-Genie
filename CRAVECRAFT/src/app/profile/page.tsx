"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Crosshair, Loader2, MapPin, Plus, Trash2, User } from "lucide-react";
import type { Address } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { INDIAN_STATES } from "@/lib/locations/india";
import { validateIndianAddressInput } from "@/lib/locations/address-validation";

export default function ProfilePage() {
  const {
    user,
    authLoading,
    notifications,
    markAllNotificationsRead,
    refreshUser,
    detectLiveLocation,
    detectingLocation,
    notify,
  } = useApp();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    recipientName: "",
    phone: "",
    line1: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    latitude: null as number | null,
    longitude: null as number | null,
  });

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone);
      fetch("/api/addresses", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setAddresses(d.addresses ?? []))
        .catch(() => {});
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone }),
    });
    if (res.ok) {
      await refreshUser();
      notify("Profile updated!");
    } else {
      notify("Failed to update profile.", "error");
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const checked = validateIndianAddressInput(addrForm);
    if (!checked.valid) {
      notify(checked.error, "error");
      return;
    }
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...checked.data, isDefault: addresses.length === 0 }),
    });
    const data = await res.json();
    if (res.ok) {
      setAddresses((prev) => [data.address, ...prev]);
      setShowAdd(false);
      notify("Address verified and added!");
    } else {
      notify(data.error || "Invalid address details.", "error");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    notify("Address removed", "info");
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="cc-card p-8">
          <User className="mx-auto h-10 w-10 text-[#155EEF]" />
          <h1 className="mt-3 text-2xl font-extrabold text-[#102A56]">
            Sign in to view your profile
          </h1>
          <Link
            href="/auth/login?next=/profile"
            className="mt-5 inline-block rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#102A56]">
            Account & Preferences
          </h1>
          <p className="text-sm text-slate-600">
            Role:{" "}
            <span className="font-bold uppercase text-[#155EEF]">
              {user?.role}
            </span>{" "}
            • {user?.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/orders"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#102A56]"
          >
            Order History
          </Link>
          {(user?.role === "restaurant" || user?.role === "admin") && (
            <Link
              href="/restaurant-dashboard"
              className="rounded-xl bg-[#155EEF] px-4 py-2 text-xs font-bold text-white"
            >
              Restaurant Dashboard
            </Link>
          )}
          {(user?.role === "delivery" || user?.role === "admin") && (
            <Link
              href="/delivery-dashboard"
              className="rounded-xl bg-[#102A56] px-4 py-2 text-xs font-bold text-white"
            >
              Delivery Dashboard
            </Link>
          )}
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white"
            >
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 cc-card p-6 space-y-4 h-fit"
        >
          <h2 className="text-lg font-extrabold text-[#102A56]">
            Personal Details
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Full Name
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Phone Number
            </label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Email Address
            </label>
            <input
              disabled
              value={user?.email || ""}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#155EEF] py-2.5 text-sm font-bold text-white hover:bg-[#102A56]"
          >
            Save Profile
          </button>
        </form>

        {/* Addresses + Notifications */}
        <div className="lg:col-span-7 space-y-6">
          <div className="cc-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#102A56]">
                <MapPin className="h-5 w-5 text-[#155EEF]" />
                Saved Delivery Addresses
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#155EEF] px-3 py-1.5 text-xs font-bold text-[#155EEF]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Address
              </button>
            </div>

            {showAdd && (
              <form
                onSubmit={handleCreateAddress}
                className="grid grid-cols-1 gap-3 rounded-2xl bg-[#EFF6FF] p-4 sm:grid-cols-2"
              >
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#102A56]">
                    Add Pan-India Delivery Address
                  </span>
                  <button
                    type="button"
                    disabled={detectingLocation}
                    onClick={async () => {
                      const res = await detectLiveLocation();
                      if (res) {
                        const matchedState = INDIAN_STATES.find(
                          (s) =>
                            res.state &&
                            s.toLowerCase() === res.state.toLowerCase()
                        );
                        setAddrForm((prev) => ({
                          ...prev,
                          city: res.city || prev.city,
                          state: matchedState || prev.state,
                          pincode: res.pincode || prev.pincode,
                          line1:
                            prev.line1 ||
                            res.area ||
                            res.formattedAddress ||
                            prev.line1,
                          latitude: res.latitude,
                          longitude: res.longitude,
                        }));
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-[#16A34A] hover:bg-emerald-50 disabled:opacity-50"
                  >
                    {detectingLocation ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Crosshair className="h-3.5 w-3.5" />
                    )}
                    {detectingLocation
                      ? "Detecting GPS..."
                      : "Detect Live Location & Auto-fill"}
                  </button>
                </div>
                <input
                  required
                  placeholder="Label (Home / Work)"
                  value={addrForm.label}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, label: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Recipient Name"
                  value={addrForm.recipientName}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, recipientName: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  type="tel"
                  placeholder="10-digit Mobile (e.g. 9876543210)"
                  value={addrForm.phone}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, phone: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[1-9][0-9]{5}"
                  title="Enter a valid 6-digit Indian pincode (e.g. 516001)"
                  placeholder="6-digit Pincode (e.g. 516001)"
                  value={addrForm.pincode}
                  onChange={(e) =>
                    setAddrForm({
                      ...addrForm,
                      pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  minLength={6}
                  placeholder="Street / House / Flat (min 6 chars)"
                  value={addrForm.line1}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, line1: e.target.value })
                  }
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="City (any Indian city)"
                  value={addrForm.city}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, city: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <select
                  required
                  value={addrForm.state}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, state: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-[#155EEF] py-2 text-xs font-bold text-white"
                >
                  Save Address
                </button>
              </form>
            )}

            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex items-start justify-between rounded-xl border border-slate-200 p-3.5"
                >
                  <div>
                    <span className="text-xs font-extrabold uppercase text-[#155EEF]">
                      {addr.label}
                    </span>
                    <p className="text-sm font-bold text-[#102A56]">
                      {addr.recipientName} • {addr.phone}
                    </p>
                    <p className="text-xs text-slate-600">
                      {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete address"
                    onClick={() => void handleDeleteAddress(addr.id)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="cc-card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#102A56]">
                <Bell className="h-5 w-5 text-[#155EEF]" />
                Notifications
              </h2>
              <button
                type="button"
                onClick={() => void markAllNotificationsRead()}
                className="text-xs font-bold text-[#155EEF] hover:underline"
              >
                Mark all read
              </button>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500">No notifications yet.</p>
            ) : (
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3 text-xs ${
                      n.isRead
                        ? "border-slate-100 bg-white"
                        : "border-blue-200 bg-[#EFF6FF]"
                    }`}
                  >
                    <p className="font-bold text-[#102A56]">{n.title}</p>
                    <p className="mt-0.5 text-slate-600">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
