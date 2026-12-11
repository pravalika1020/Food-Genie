"use client";

import { useEffect } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const SYNC_CHANNEL = "cravecraft_order_sync";

export function emitOrderSyncEvent(orderId?: string) {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }
  try {
    const bc = new BroadcastChannel(SYNC_CHANNEL);
    bc.postMessage({ orderId: orderId ?? null, at: Date.now() });
    bc.close();
  } catch {
    // ignore BroadcastChannel failures in restricted contexts
  }
}

export function useOrderRealtimeSync(
  onRefresh: () => void | Promise<void>,
  options?: {
    orderId?: string;
    enabled?: boolean;
    intervalMs?: number;
  }
) {
  const orderId = options?.orderId;
  const enabled = options?.enabled ?? true;
  const intervalMs = options?.intervalMs ?? 4000;

  useEffect(() => {
    if (!enabled) return;

    const supabase = createSupabaseBrowserClient();
    let sbChannel: ReturnType<NonNullable<typeof supabase>["channel"]> | null =
      null;

    if (supabase) {
      sbChannel = supabase
        .channel(orderId ? `order-rt-${orderId}` : "orders-rt-all")
        .on(
          "postgres_changes",
          orderId
            ? {
                event: "*",
                schema: "public",
                table: "orders",
                filter: `id=eq.${orderId}`,
              }
            : {
                event: "*",
                schema: "public",
                table: "orders",
              },
          () => {
            void onRefresh();
          }
        )
        .subscribe();
    }

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel(SYNC_CHANNEL);
        bc.onmessage = (ev: MessageEvent<{ orderId?: string | null }>) => {
          if (!orderId || !ev.data?.orderId || ev.data.orderId === orderId) {
            void onRefresh();
          }
        };
      } catch {
        bc = null;
      }
    }

    const timer = setInterval(() => {
      if (
        typeof document === "undefined" ||
        document.visibilityState === "visible"
      ) {
        void onRefresh();
      }
    }, intervalMs);

    return () => {
      clearInterval(timer);
      if (bc) bc.close();
      if (sbChannel && supabase) {
        void supabase.removeChannel(sbChannel);
      }
    };
  }, [enabled, intervalMs, onRefresh, orderId]);
}
