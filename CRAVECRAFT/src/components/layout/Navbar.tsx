"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  ChevronDown,
  Home,
  LogOut,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CraveCraftLogo } from "@/components/brand/CraveCraftLogo";
import { LocationSelector } from "@/components/location/LocationSelector";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    cartCount,
    unreadNotifications,
    hasTasteProfile,
    setTasteModalOpen,
    logout,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left: Logo + Location */}
          <div className="flex items-center gap-4 min-w-0">
            <Link href="/" className="shrink-0">
              <CraveCraftLogo />
            </Link>

            <div className="hidden md:block">
              <LocationSelector variant="navbar" />
            </div>
          </div>

          {/* Center: Search Bar (Desktop) */}
          <form
            onSubmit={handleSearch}
            className="hidden lg:flex flex-1 max-w-md items-center rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 focus-within:border-[#155EEF] focus-within:bg-white transition"
          >
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search biryani, dosa, restaurants, or under ₹99..."
              className="w-full bg-transparent px-2.5 text-sm text-[#172554] placeholder:text-slate-400 outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#155EEF] px-3 py-1 text-xs font-semibold text-white hover:bg-[#102A56]"
            >
              Search
            </button>
          </form>

          {/* Right: Links + Cart + Account */}
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/restaurants"
              className={`hidden md:inline-flex items-center rounded-lg px-2.5 py-1.5 text-sm font-semibold transition ${
                pathname.startsWith("/restaurants")
                  ? "bg-[#EFF6FF] text-[#155EEF]"
                  : "text-slate-700 hover:text-[#155EEF]"
              }`}
            >
              Restaurants
            </Link>

            <Link
              href="/offers"
              className={`hidden md:inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold transition ${
                pathname === "/offers"
                  ? "bg-[#EFF6FF] text-[#155EEF]"
                  : "text-slate-700 hover:text-[#155EEF]"
              }`}
            >
              <Tag className="h-3.5 w-3.5" />
              Offers
            </Link>

            <Link
              href="/orders"
              className={`hidden md:inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold transition ${
                pathname.startsWith("/orders")
                  ? "bg-[#EFF6FF] text-[#155EEF]"
                  : "text-slate-700 hover:text-[#155EEF]"
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              My Orders
            </Link>

            <Link
              href="/ai"
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold border transition ${
                pathname === "/ai"
                  ? "bg-[#155EEF] text-white border-[#155EEF]"
                  : "bg-[#EFF6FF] text-[#155EEF] border-blue-200 hover:bg-blue-100"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Order
            </Link>

            <button
              type="button"
              onClick={() => setTasteModalOpen(true)}
              title="Configure AI Taste & Dietary Profile"
              className={`hidden xl:inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold border transition ${
                hasTasteProfile
                  ? "border-emerald-200 bg-emerald-50 text-[#16A34A]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-[#155EEF]"
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              {hasTasteProfile ? "Taste Active" : "AI Profile"}
            </button>

            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-[#172554] hover:border-[#155EEF] transition"
            >
              <ShoppingBag className="h-4 w-4 text-[#155EEF]" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#155EEF] px-1.5 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#102A56] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#155EEF] transition"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {user.fullName.split(" ")[0] || "Account"}
                  </span>
                  {unreadNotifications > 0 && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  )}
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50"
                  >
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="text-xs font-bold text-[#102A56] truncate">
                        {user.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {user.email} •{" "}
                        <span className="uppercase font-semibold text-[#155EEF]">
                          {user.role}
                        </span>
                      </p>
                    </div>
                    <div className="py-1 flex flex-col text-sm">
                      <Link
                        href="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="rounded-lg px-3 py-2 text-slate-700 hover:bg-[#EFF6FF] hover:text-[#155EEF]"
                      >
                        Profile & Addresses
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setMenuOpen(false)}
                        className="rounded-lg px-3 py-2 text-slate-700 hover:bg-[#EFF6FF] hover:text-[#155EEF]"
                      >
                        My Orders
                      </Link>
                      <Link
                        href="/favorites"
                        onClick={() => setMenuOpen(false)}
                        className="rounded-lg px-3 py-2 text-slate-700 hover:bg-[#EFF6FF] hover:text-[#155EEF]"
                      >
                        Favorites
                      </Link>
                      {(user.role === "restaurant" || user.role === "admin") && (
                        <Link
                          href="/restaurant-dashboard"
                          onClick={() => setMenuOpen(false)}
                          className="rounded-lg px-3 py-2 font-semibold text-[#155EEF] hover:bg-[#EFF6FF]"
                        >
                          Restaurant Dashboard
                        </Link>
                      )}
                      {(user.role === "delivery" || user.role === "admin") && (
                        <Link
                          href="/delivery-dashboard"
                          onClick={() => setMenuOpen(false)}
                          className="rounded-lg px-3 py-2 font-semibold text-[#155EEF] hover:bg-[#EFF6FF]"
                        >
                          Delivery Dashboard
                        </Link>
                      )}
                      {user.role === "admin" && (
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="rounded-lg px-3 py-2 font-semibold text-[#102A56] hover:bg-[#EFF6FF]"
                        >
                          Admin Control Panel
                        </Link>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        void logout();
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="rounded-xl bg-[#155EEF] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#102A56] transition"
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>

        {/* Mobile compact location + search bar */}
        <div className="border-t border-slate-100 px-4 py-2 lg:hidden flex items-center gap-2">
          <div className="md:hidden shrink-0">
            <LocationSelector variant="navbar" />
          </div>
          <form
            onSubmit={handleSearch}
            className="flex flex-1 items-center rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5"
          >
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food, restaurants, or under ₹99..."
              className="w-full bg-transparent px-2 text-sm text-[#172554] outline-none"
            />
          </form>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white py-1.5 md:hidden"
      >
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
            pathname === "/" ? "text-[#155EEF]" : "text-slate-500"
          }`}
        >
          <Home className="h-5 w-5" />
          Home
        </Link>
        <Link
          href="/search"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
            pathname === "/search" ? "text-[#155EEF]" : "text-slate-500"
          }`}
        >
          <Search className="h-5 w-5" />
          Search
        </Link>
        <Link
          href="/ai"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
            pathname === "/ai" ? "text-[#155EEF]" : "text-slate-500"
          }`}
        >
          <Bot className="h-5 w-5" />
          CraveAI
        </Link>
        <Link
          href="/orders"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
            pathname.startsWith("/orders") ? "text-[#155EEF]" : "text-slate-500"
          }`}
        >
          <Package className="h-5 w-5" />
          Orders
        </Link>
        <Link
          href={user ? "/profile" : "/auth/login"}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
            pathname === "/profile" || pathname.startsWith("/auth")
              ? "text-[#155EEF]"
              : "text-slate-500"
          }`}
        >
          <User className="h-5 w-5" />
          {user ? "Account" : "Login"}
        </Link>
      </nav>
    </>
  );
}
