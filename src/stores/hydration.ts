"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";

/**
 * Persisted stores use `skipHydration` so the server HTML and the first client render
 * match. `StoreHydrator` rehydrates them after mount and flips this flag; UI that depends
 * on persisted state waits for it (rendering a skeleton meanwhile).
 */
export const useHydrationStore = create<{ hydrated: boolean; setHydrated: () => void }>((set) => ({
  hydrated: false,
  setHydrated: () => set({ hydrated: true }),
}));

export function useHydrated(): boolean {
  return useSyncExternalStore(
    useHydrationStore.subscribe,
    () => useHydrationStore.getState().hydrated,
    () => false,
  );
}
