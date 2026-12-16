"use client";

import { useEffect } from "react";

import { useAuthStore } from "@/stores/auth-store";
import { useBookingsStore } from "@/stores/bookings-store";
import { useHydrationStore } from "@/stores/hydration";

/** Rehydrates persisted stores after mount (see stores/hydration.ts). */
export function StoreHydrator() {
  useEffect(() => {
    Promise.all([useAuthStore.persist.rehydrate(), useBookingsStore.persist.rehydrate()]).finally(() =>
      useHydrationStore.getState().setHydrated(),
    );
  }, []);
  return null;
}
