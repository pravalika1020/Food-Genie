"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  Favorite,
  FoodItem,
  NotificationItem,
  PricingBreakdown,
  PricingSettings,
  Profile,
} from "@/types/domain";
import {
  calculateOrderPricing,
  DEFAULT_PRICING_SETTINGS,
} from "@/lib/pricing/calculator";
import { ALL_INDIA_LABEL } from "@/lib/locations/india";
import type { ReverseGeocodeResult } from "@/app/api/location/reverse/route";
import { useLiveLocation } from "@/hooks/useLiveLocation";
import type { AiCartContext, TasteProfile } from "@/lib/ai/crave-ai";
import { SAVED_COUPON_STORAGE_KEY } from "@/components/offers/QuickCouponBar";

export interface LocalCartItem {
  foodItem: FoodItem;
  quantity: number;
}

interface ToastMessage {
  id: string;
  title: string;
  type: "success" | "error" | "info";
}

interface PendingReplaceState {
  item: FoodItem;
  quantity: number;
}

interface AppContextValue {
  user: Profile | null;
  authLoading: boolean;
  appMode: "supabase" | "demo";
  locationArea: string;
  setLocationArea: (area: string) => void;
  liveLocation: ReverseGeocodeResult | null;
  detectingLocation: boolean;
  detectLiveLocation: () => Promise<ReverseGeocodeResult | null>;
  cartItems: LocalCartItem[];
  cartRestaurantId: string | null;
  cartRestaurantName: string | null;
  cartCount: number;
  cartPricing: PricingBreakdown;
  pricingSettings: PricingSettings;
  addToCart: (item: FoodItem, quantity?: number) => void;
  updateCartQty: (foodItemId: string, quantity: number) => void;
  removeFromCart: (foodItemId: string) => void;
  clearCart: () => void;
  replaceCartWithItems: (items: FoodItem[]) => void;
  replaceCartWithEntries: (
    entries: Array<{ foodItem: FoodItem; quantity: number }>
  ) => void;
  tasteProfile: TasteProfile;
  hasTasteProfile: boolean;
  updateTasteProfile: (patch: Partial<TasteProfile>) => void;
  resetTasteProfile: () => void;
  tasteModalOpen: boolean;
  setTasteModalOpen: (open: boolean) => void;
  applyAiCoupon: (code: string) => void;
  cartContextPayload: AiCartContext;
  favorites: Favorite[];
  isFavoriteRestaurant: (restaurantId: string) => boolean;
  isFavoriteFood: (foodItemId: string) => boolean;
  toggleFavorite: (target: { restaurantId?: string; foodItemId?: string }) => Promise<void>;
  notifications: NotificationItem[];
  unreadNotifications: number;
  markAllNotificationsRead: () => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  notify: (title: string, type?: ToastMessage["type"]) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_STORAGE_KEY = "cravecraft_cart_v1";
const LOCATION_STORAGE_KEY = "cravecraft_location_v1";
const TASTE_PROFILE_STORAGE_KEY = "cravecraft_ai_taste_v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [appMode, setAppMode] = useState<"supabase" | "demo">("demo");
  const [locationArea, setLocationAreaState] = useState(ALL_INDIA_LABEL);
  const [liveLocation, setLiveLocation] = useState<ReverseGeocodeResult | null>(
    null
  );
  const { detectOnce, detecting: detectingLocation } = useLiveLocation();
  const [cartItems, setCartItems] = useState<LocalCartItem[]>([]);
  const [pricingSettings, setPricingSettings] = useState<PricingSettings>(
    DEFAULT_PRICING_SETTINGS
  );
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [pendingReplace, setPendingReplace] =
    useState<PendingReplaceState | null>(null);
  const [tasteProfile, setTasteProfile] = useState<TasteProfile>({});
  const [tasteModalOpen, setTasteModalOpen] = useState(false);

  const notify = useCallback(
    (title: string, type: ToastMessage["type"] = "success") => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, title, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const syncCartToServer = useCallback(
    async (items: LocalCartItem[], currentUser: Profile | null) => {
      if (typeof window !== "undefined") {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      }
      if (!currentUser) return;
      try {
        await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            restaurantId: items[0]?.foodItem.restaurantId ?? null,
            items: items.map((i) => ({
              foodItemId: i.foodItem.id,
              quantity: i.quantity,
            })),
          }),
        });
      } catch {
        // Local cart remains preserved
      }
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const [meRes, healthRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/health", { cache: "no-store" }),
      ]);
      const meData = await meRes.json();
      const healthData = await healthRes.json();

      const nextUser: Profile | null = meData.user ?? null;
      setUser(nextUser);
      if (healthData?.config?.mode) setAppMode(healthData.config.mode);
      if (healthData?.pricing) setPricingSettings(healthData.pricing);

      if (nextUser) {
        const [favRes, notifRes, cartRes] = await Promise.all([
          fetch("/api/favorites", { cache: "no-store" }),
          fetch("/api/notifications", { cache: "no-store" }),
          fetch("/api/cart", { cache: "no-store" }),
        ]);
        const favJson = await favRes.json();
        const notifJson = await notifRes.json();
        const cartJson = await cartRes.json();
        setFavorites(favJson.favorites ?? []);
        setNotifications(notifJson.notifications ?? []);

        if (cartJson?.cart?.items?.length > 0) {
          const serverItems: LocalCartItem[] = cartJson.cart.items
            .filter((ci: { foodItem?: FoodItem }) => Boolean(ci.foodItem))
            .map((ci: { foodItem: FoodItem; quantity: number }) => ({
              foodItem: ci.foodItem,
              quantity: ci.quantity,
            }));
          setCartItems(serverItems);
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(serverItems));
        }
      } else {
        setFavorites([]);
        setNotifications([]);
      }
    } catch {
      // ignore initial hydration error
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const savedLoc = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (savedLoc) setLocationAreaState(savedLoc);

      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as LocalCartItem[];
        if (Array.isArray(parsed)) setCartItems(parsed);
      }

      const savedTaste = localStorage.getItem(TASTE_PROFILE_STORAGE_KEY);
      if (savedTaste) {
        const parsedTaste = JSON.parse(savedTaste) as TasteProfile;
        if (parsedTaste && typeof parsedTaste === "object") {
          setTasteProfile(parsedTaste);
        }
      }
    } catch {
      // ignore storage errors
    }
    void refreshUser();
  }, [refreshUser]);

  const setLocationArea = useCallback((area: string) => {
    setLocationAreaState(area);
    if (typeof window !== "undefined") {
      localStorage.setItem(LOCATION_STORAGE_KEY, area);
    }
  }, []);

  const detectLiveLocation = useCallback(async () => {
    const res = await detectOnce();
    if (!res) {
      notify(
        "Location permission denied or unavailable. Select any Indian city or enter your pincode.",
        "info"
      );
      return null;
    }
    setLiveLocation(res);
    setLocationArea(res.displayLabel);
    notify(`Live location detected: ${res.displayLabel}`);
    return res;
  }, [detectOnce, notify, setLocationArea]);

  const cartRestaurantId = cartItems[0]?.foodItem.restaurantId ?? null;
  const cartRestaurantName = cartItems[0]?.foodItem.restaurantName ?? null;
  const cartCount = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.quantity, 0),
    [cartItems]
  );

  const cartPricing = useMemo(
    () =>
      calculateOrderPricing(
        cartItems.map((i) => ({
          foodItemId: i.foodItem.id,
          name: i.foodItem.name,
          quantity: i.quantity,
          originalPricePaise: i.foodItem.originalPricePaise,
          sellingPricePaise: i.foodItem.sellingPricePaise,
          taxRateBps: i.foodItem.taxRateBps,
        })),
        pricingSettings
      ),
    [cartItems, pricingSettings]
  );

  const addToCart = useCallback(
    (item: FoodItem, quantity = 1) => {
      if (!item.isAvailable) {
        notify(`${item.name} is currently unavailable.`, "error");
        return;
      }

      if (
        cartItems.length > 0 &&
        cartItems[0].foodItem.restaurantId !== item.restaurantId
      ) {
        setPendingReplace({ item, quantity });
        return;
      }

      setCartItems((prev) => {
        const idx = prev.findIndex((i) => i.foodItem.id === item.id);
        const next =
          idx >= 0
            ? prev.map((entry, i) =>
                i === idx
                  ? {
                      ...entry,
                      quantity: Math.min(50, entry.quantity + quantity),
                    }
                  : entry
              )
            : [...prev, { foodItem: item, quantity }];
        void syncCartToServer(next, user);
        return next;
      });
      notify(`Added ${item.name} to cart`);
    },
    [cartItems, notify, syncCartToServer, user]
  );

  const confirmReplaceCart = () => {
    if (!pendingReplace) return;
    const next: LocalCartItem[] = [
      { foodItem: pendingReplace.item, quantity: pendingReplace.quantity },
    ];
    setCartItems(next);
    void syncCartToServer(next, user);
    notify(`Cart updated with ${pendingReplace.item.name}`);
    setPendingReplace(null);
  };

  const updateCartQty = useCallback(
    (foodItemId: string, quantity: number) => {
      setCartItems((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((i) => i.foodItem.id !== foodItemId)
            : prev.map((i) =>
                i.foodItem.id === foodItemId
                  ? { ...i, quantity: Math.min(50, quantity) }
                  : i
              );
        void syncCartToServer(next, user);
        return next;
      });
    },
    [syncCartToServer, user]
  );

  const removeFromCart = useCallback(
    (foodItemId: string) => {
      updateCartQty(foodItemId, 0);
      notify("Item removed from cart", "info");
    },
    [notify, updateCartQty]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    void syncCartToServer([], user);
  }, [syncCartToServer, user]);

  const replaceCartWithEntries = useCallback(
    (entries: Array<{ foodItem: FoodItem; quantity: number }>) => {
      const available = entries.filter(
        (e) => e.foodItem.isAvailable && e.quantity > 0
      );
      if (available.length === 0) return;
      const primaryRestId = available[0].foodItem.restaurantId;
      const sameKitchen = available.filter(
        (e) => e.foodItem.restaurantId === primaryRestId
      );
      const next: LocalCartItem[] = sameKitchen.map((e) => ({
        foodItem: e.foodItem,
        quantity: Math.min(50, Math.max(1, Math.floor(e.quantity))),
      }));
      setCartItems(next);
      setPendingReplace(null);
      void syncCartToServer(next, user);
      const totalCount = next.reduce((sum, i) => sum + i.quantity, 0);
      notify(
        `Added ${totalCount} item${totalCount > 1 ? "s" : ""} from ${sameKitchen[0].foodItem.restaurantName || "Kitchen"} to cart`
      );
    },
    [notify, syncCartToServer, user]
  );

  const replaceCartWithItems = useCallback(
    (items: FoodItem[]) => {
      replaceCartWithEntries(items.map((foodItem) => ({ foodItem, quantity: 1 })));
    },
    [replaceCartWithEntries]
  );

  const updateTasteProfile = useCallback(
    (patch: Partial<TasteProfile>) => {
      setTasteProfile((prev) => {
        const next: TasteProfile = { ...prev, ...patch };
        if (typeof window !== "undefined") {
          localStorage.setItem(TASTE_PROFILE_STORAGE_KEY, JSON.stringify(next));
        }
        return next;
      });
    },
    []
  );

  const resetTasteProfile = useCallback(() => {
    setTasteProfile({});
    if (typeof window !== "undefined") {
      localStorage.removeItem(TASTE_PROFILE_STORAGE_KEY);
    }
    notify("AI Taste Profile cleared", "info");
  }, [notify]);

  const applyAiCoupon = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return;
      if (typeof window !== "undefined") {
        localStorage.setItem(SAVED_COUPON_STORAGE_KEY, normalized);
      }
      notify(`Coupon ${normalized} saved for checkout!`);
    },
    [notify]
  );

  const hasTasteProfile = useMemo(
    () =>
      Boolean(
        tasteProfile.dietary ||
          tasteProfile.spiceLevel ||
          tasteProfile.maxBudgetRupees ||
          tasteProfile.healthyOnly ||
          tasteProfile.preferredCity ||
          (tasteProfile.avoidIngredients?.length ?? 0) > 0 ||
          (tasteProfile.householdSize && tasteProfile.householdSize > 1)
      ),
    [tasteProfile]
  );

  const cartContextPayload: AiCartContext = useMemo(
    () => ({
      restaurantId: cartRestaurantId,
      restaurantName: cartRestaurantName,
      subtotalPaise: cartPricing.foodSubtotalPaise,
      items: cartItems.map((ci) => ({
        id: ci.foodItem.id,
        name: ci.foodItem.name,
        quantity: ci.quantity,
        sellingPricePaise: ci.foodItem.sellingPricePaise,
      })),
    }),
    [cartItems, cartPricing.foodSubtotalPaise, cartRestaurantId, cartRestaurantName]
  );

  const isFavoriteRestaurant = useCallback(
    (restaurantId: string) =>
      favorites.some((f) => f.restaurantId === restaurantId),
    [favorites]
  );

  const isFavoriteFood = useCallback(
    (foodItemId: string) => favorites.some((f) => f.foodItemId === foodItemId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (target: { restaurantId?: string; foodItemId?: string }) => {
      if (!user) {
        notify("Please sign in to save favorites.", "info");
        return;
      }
      try {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(target),
        });
        const data = await res.json();
        if (res.ok) {
          setFavorites(data.favorites ?? []);
          notify(
            data.favorited ? "Saved to favorites" : "Removed from favorites",
            "info"
          );
        }
      } catch {
        notify("Could not update favorites.", "error");
      }
    },
    [notify, user]
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!user) return;
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, [user]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setFavorites([]);
    setNotifications([]);
    notify("Signed out successfully", "info");
  }, [notify]);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        appMode,
        locationArea,
        setLocationArea,
        liveLocation,
        detectingLocation,
        detectLiveLocation,
        cartItems,
        cartRestaurantId,
        cartRestaurantName,
        cartCount,
        cartPricing,
        pricingSettings,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        replaceCartWithItems,
        replaceCartWithEntries,
        tasteProfile,
        hasTasteProfile,
        updateTasteProfile,
        resetTasteProfile,
        tasteModalOpen,
        setTasteModalOpen,
        applyAiCoupon,
        cartContextPayload,
        favorites,
        isFavoriteRestaurant,
        isFavoriteFood,
        toggleFavorite,
        notifications,
        unreadNotifications,
        markAllNotificationsRead,
        refreshUser,
        logout,
        notify,
      }}
    >
      {children}

      {/* Restaurant Conflict Confirmation Dialog */}
      {pendingReplace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="replace-cart-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <h3
              id="replace-cart-title"
              className="text-lg font-bold text-[#102A56]"
            >
              Replace items in your cart?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Your cart currently has items from{" "}
              <span className="font-semibold text-[#172554]">
                {cartRestaurantName || "another restaurant"}
              </span>
              . Do you want to clear your existing cart and add{" "}
              <span className="font-semibold text-[#155EEF]">
                {pendingReplace.item.name}
              </span>
              ?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingReplace(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keep Current Cart
              </button>
              <button
                type="button"
                onClick={confirmReplaceCart}
                className="rounded-xl bg-[#155EEF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#102A56]"
              >
                Replace Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 top-20 z-50 flex flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium shadow-lg border ${
              t.type === "error"
                ? "bg-red-50 text-red-800 border-red-200"
                : t.type === "info"
                ? "bg-[#EFF6FF] text-[#102A56] border-blue-200"
                : "bg-emerald-50 text-emerald-800 border-emerald-200"
            }`}
          >
            {t.title}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}
