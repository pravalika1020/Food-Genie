"use client";

import React from "react";
import { Check, Flame, RotateCcw, ShieldAlert, Sparkles, Users, Wallet, X } from "lucide-react";
import { useApp } from "@/context/AppContext";

const AVOID_OPTIONS = ["onion", "garlic", "peanut", "dairy", "sugar"];
const BUDGET_PRESETS = [99, 149, 199, 299, 499];

export function TasteProfileModal() {
  const {
    tasteProfile,
    updateTasteProfile,
    resetTasteProfile,
    tasteModalOpen,
    setTasteModalOpen,
    notify,
  } = useApp();

  if (!tasteModalOpen) return null;

  const toggleAvoid = (term: string) => {
    const current = tasteProfile.avoidIngredients ?? [];
    const next = current.includes(term)
      ? current.filter((t) => t !== term)
      : [...current, term];
    updateTasteProfile({ avoidIngredients: next });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="taste-profile-title"
    >
      <div className="w-full max-w-lg rounded-3xl border border-blue-200 bg-white p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-extrabold text-[#155EEF]">
              <Sparkles className="h-3.5 w-3.5" />
              CRAVEAI MEMORY
            </span>
            <h2
              id="taste-profile-title"
              className="mt-2 text-xl font-extrabold text-[#102A56]"
            >
              Your AI Taste &amp; Dietary Profile
            </h2>
            <p className="text-xs text-slate-500">
              CraveAI automatically applies these preferences across chats,
              menus, search, and smart cart pairings.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close taste profile modal"
            onClick={() => setTasteModalOpen(false)}
            className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Dietary */}
        <div className="space-y-2">
          <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Dietary Preference
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { value: undefined, label: "Any" },
                { value: "veg", label: "Pure Veg" },
                { value: "non_veg", label: "Non-Veg" },
                { value: "egg", label: "Eggetarian" },
              ] as const
            ).map((opt) => {
              const active = tasteProfile.dietary === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => updateTasteProfile({ dietary: opt.value })}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    active
                      ? "border-[#155EEF] bg-[#155EEF] text-white"
                      : "border-slate-200 bg-[#F8FAFC] text-[#172554] hover:border-blue-200"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Spice */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            Spice Tolerance
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { value: undefined, label: "Any" },
                { value: "mild", label: "Mild" },
                { value: "medium", label: "Medium" },
                { value: "spicy", label: "Spicy" },
              ] as const
            ).map((opt) => {
              const active = tasteProfile.spiceLevel === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => updateTasteProfile({ spiceLevel: opt.value })}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    active
                      ? "border-[#155EEF] bg-[#155EEF] text-white"
                      : "border-slate-200 bg-[#F8FAFC] text-[#172554] hover:border-blue-200"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Max Budget */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <Wallet className="h-3.5 w-3.5 text-[#16A34A]" />
            Default Budget Per Dish
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateTasteProfile({ maxBudgetRupees: undefined })}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                !tasteProfile.maxBudgetRupees
                  ? "border-[#155EEF] bg-[#155EEF] text-white"
                  : "border-slate-200 bg-[#F8FAFC] text-[#172554]"
              }`}
            >
              No Limit
            </button>
            {BUDGET_PRESETS.map((rupees) => (
              <button
                key={rupees}
                type="button"
                onClick={() => updateTasteProfile({ maxBudgetRupees: rupees })}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  tasteProfile.maxBudgetRupees === rupees
                    ? "border-[#16A34A] bg-[#16A34A] text-white"
                    : "border-slate-200 bg-[#F8FAFC] text-[#172554]"
                }`}
              >
                Under ₹{rupees}
              </button>
            ))}
          </div>
        </div>

        {/* Guests & Healthy toggle */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#102A56]">
              <Users className="h-3.5 w-3.5 text-[#155EEF]" />
              Typical Ordering For
            </label>
            <div className="flex gap-1.5">
              {[1, 2, 4, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => updateTasteProfile({ householdSize: n })}
                  className={`flex-1 rounded-lg border py-1.5 text-xs font-bold ${
                    (tasteProfile.householdSize ?? 1) === n
                      ? "border-[#155EEF] bg-[#155EEF] text-white"
                      : "border-slate-200 bg-white text-[#172554]"
                  }`}
                >
                  {n === 1 ? "Solo" : `${n}`}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              updateTasteProfile({ healthyOnly: !tasteProfile.healthyOnly })
            }
            className={`rounded-2xl border p-3 text-left transition ${
              tasteProfile.healthyOnly
                ? "border-[#16A34A] bg-emerald-50"
                : "border-slate-200 bg-[#F8FAFC]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#102A56]">
                Healthy &amp; Light Mode
              </span>
              {tasteProfile.healthyOnly && (
                <Check className="h-4 w-4 text-[#16A34A]" />
              )}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Prioritize millets, salads &amp; low-calorie bowls
            </p>
          </button>
        </div>

        {/* Avoid Ingredients */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
            Exclude Ingredients / Allergens
          </label>
          <div className="flex flex-wrap gap-2">
            {AVOID_OPTIONS.map((term) => {
              const active = (tasteProfile.avoidIngredients ?? []).includes(term);
              return (
                <button
                  key={term}
                  type="button"
                  onClick={() => toggleAvoid(term)}
                  className={`rounded-full border px-3 py-1 text-xs font-bold capitalize transition ${
                    active
                      ? "border-amber-500 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-200"
                  }`}
                >
                  No {term}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={resetTasteProfile}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setTasteModalOpen(false);
              notify("AI Taste Profile saved!");
            }}
            className="rounded-xl bg-[#155EEF] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#102A56]"
          >
            Save &amp; Apply AI Profile
          </button>
        </div>
      </div>
    </div>
  );
}
