"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  Crosshair,
  Globe,
  Loader2,
  MapPin,
  Navigation,
  Search,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  ALL_INDIA_LABEL,
  isValidIndianPincode,
  PAN_INDIA_CITIES,
} from "@/lib/locations/india";

export function LocationSelector({
  variant = "navbar",
}: {
  variant?: "navbar" | "hero";
}) {
  const {
    locationArea,
    setLocationArea,
    liveLocation,
    detectingLocation,
    detectLiveLocation,
    notify,
  } = useApp();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [customCityOrPin, setCustomCityOrPin] = useState("");

  const filteredCities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PAN_INDIA_CITIES;
    return PAN_INDIA_CITIES.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.popularAreas.some((a) => a.toLowerCase().includes(q))
    );
  }, [search]);

  const selectLocation = (label: string) => {
    setLocationArea(label);
    setOpen(false);
    notify(`Delivery location set to ${label}`, "info");
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = customCityOrPin.trim();
    if (!val) return;
    if (/^\d+$/.test(val) && !isValidIndianPincode(val)) {
      notify("Please enter a valid 6-digit Indian pincode.", "error");
      return;
    }
    const formatted = isValidIndianPincode(val) ? `Pincode • ${val}` : val;
    selectLocation(formatted);
    setCustomCityOrPin("");
  };

  const handleDetectClick = async () => {
    const res = await detectLiveLocation();
    if (res) {
      setOpen(false);
    }
  };

  return (
    <>
      <div
        className={
          variant === "hero"
            ? "flex w-full items-center justify-between gap-1.5"
            : "inline-flex items-center gap-1"
        }
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Select Pan-India delivery location"
          className={
            variant === "hero"
              ? "flex flex-1 min-w-0 items-center justify-between gap-2 text-left text-xs font-bold text-[#102A56]"
              : "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#172554] hover:border-[#155EEF] transition max-w-[180px]"
          }
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <MapPin className="h-3.5 w-3.5 text-[#155EEF] shrink-0" />
            <span className="truncate">{locationArea}</span>
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          disabled={detectingLocation}
          onClick={() => void handleDetectClick()}
          title="Detect live GPS location"
          aria-label="Detect live GPS location"
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-[11px] font-bold text-[#16A34A] hover:bg-emerald-100 disabled:opacity-60 transition"
        >
          {detectingLocation ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Crosshair className="h-3.5 w-3.5" />
          )}
          {variant === "hero" && (
            <span className="hidden sm:inline">
              {detectingLocation ? "Locating..." : "Detect"}
            </span>
          )}
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pan-India location selector"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="cc-gradient-hero flex items-center justify-between px-5 py-4 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                  Pan-India Delivery Coverage
                </p>
                <h2 className="text-lg font-extrabold">
                  Choose Your City, Area, or Detect Live Location
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close location modal"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-white/15 p-1.5 hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              {/* Quick Actions: Detect Live GPS & All India */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={detectingLocation}
                  onClick={() => void handleDetectClick()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-[#16A34A] hover:bg-emerald-100 disabled:opacity-50"
                >
                  {detectingLocation ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Navigation className="h-3.5 w-3.5" />
                  )}
                  {detectingLocation
                    ? "Detecting Live Location..."
                    : "Detect Live Location (GPS)"}
                </button>

                <button
                  type="button"
                  onClick={() => selectLocation(ALL_INDIA_LABEL)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition ${
                    locationArea === ALL_INDIA_LABEL
                      ? "bg-[#155EEF] text-white border-[#155EEF]"
                      : "bg-[#EFF6FF] text-[#155EEF] border-blue-200 hover:bg-blue-100"
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  All India (Pan-India)
                </button>
              </div>

              {liveLocation && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-xs text-emerald-900">
                  <p className="font-bold">
                    Last Detected GPS: {liveLocation.displayLabel}
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Coordinates: {liveLocation.latitude.toFixed(5)},{" "}
                    {liveLocation.longitude.toFixed(5)}
                    {liveLocation.pincode
                      ? ` • Pincode: ${liveLocation.pincode}`
                      : ""}
                  </p>
                </div>
              )}

              {/* Custom City or 6-digit Indian Pincode */}
              <form onSubmit={handleCustomSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={customCityOrPin}
                  onChange={(e) => setCustomCityOrPin(e.target.value)}
                  placeholder="Enter any Indian city, locality, or 6-digit pincode (e.g. 400001, Surat)..."
                  className="flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs text-[#172554] outline-none focus:border-[#155EEF]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#102A56] px-4 py-2 text-xs font-bold text-white hover:bg-[#155EEF]"
                >
                  Set Location
                </button>
              </form>

              {/* Filter Cities */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter cities or states across India..."
                  className="w-full text-xs text-[#172554] outline-none"
                />
              </div>

              {/* Pan-India City Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredCities.map((hub) => (
                  <div
                    key={hub.city}
                    className="rounded-2xl border border-slate-200 p-3.5 hover:border-[#155EEF] transition"
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => selectLocation(hub.city)}
                        className="text-sm font-extrabold text-[#102A56] hover:text-[#155EEF]"
                      >
                        {hub.city}
                      </button>
                      <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#155EEF]">
                        {hub.state} • {hub.region}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {hub.popularAreas.map((area) => (
                        <button
                          key={area}
                          type="button"
                          onClick={() =>
                            selectLocation(`${hub.city} • ${area}`)
                          }
                          className="rounded-lg bg-[#F8FAFC] border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#155EEF] hover:text-[#155EEF]"
                        >
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
