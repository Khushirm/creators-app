"use client";

import { create } from "zustand";

/** Which call's lobby is open (opened from the next-call card, rows and notifications). */
export const useLobby = create<{ callId: string | null; open: (id: string) => void; close: () => void }>((set) => ({
  callId: null,
  open: (callId) => set({ callId }),
  close: () => set({ callId: null }),
}));
