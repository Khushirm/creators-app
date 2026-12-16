"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { DEFAULT_AVAILABILITY, type Availability } from "@/features/availability/model";
import {
  seedRequests,
  seedUpcoming,
  type CallRequest,
  type DeclineReason,
  type UpcomingCall,
} from "@/features/bookings/model";

interface DeclinedRequest {
  request: CallRequest;
  index: number;
  reason: DeclineReason;
  message: string;
  sendBookingLink: boolean;
}

interface BookingsState {
  /** Set once the creator saves availability for the first time (C0 intro → C1 calls). */
  setupComplete: boolean;
  availability: Availability;
  requests: CallRequest[];
  upcoming: UpcomingCall[];
  lastDeclined: DeclinedRequest | null;
  lastCancelled: UpcomingCall | null;
  /** Calls whose "starting soon / live" notification was dismissed. */
  dismissedAlerts: string[];

  saveAvailability: (availability: Availability) => void;
  acceptRequest: (id: string) => UpcomingCall | null;
  declineRequest: (id: string, details: Omit<DeclinedRequest, "request" | "index">) => void;
  undoDecline: () => void;
  cancelCall: (id: string) => void;
  undoCancel: () => void;
  dismissAlert: (key: string) => void;
  resetDemo: () => void;
}

const initial = () => ({
  setupComplete: false,
  availability: DEFAULT_AVAILABILITY,
  requests: seedRequests(),
  upcoming: seedUpcoming(),
  lastDeclined: null,
  lastCancelled: null,
  dismissedAlerts: [] as string[],
});

export const useBookingsStore = create<BookingsState>()(
  persist(
    (set, get) => ({
      ...initial(),
      saveAvailability: (availability) => set({ availability, setupComplete: true }),
      acceptRequest: (id) => {
        const req = get().requests.find((r) => r.id === id);
        if (!req) return null;
        const call: UpcomingCall = {
          id: `up-${req.id}`,
          person: req.person,
          type: req.type,
          durationMin: req.durationMin,
          price: req.price,
          start: req.start,
        };
        set((s) => ({
          requests: s.requests.filter((r) => r.id !== id),
          upcoming: [...s.upcoming, call].sort((a, b) => a.start.localeCompare(b.start)),
        }));
        return call;
      },
      declineRequest: (id, details) =>
        set((s) => {
          const index = s.requests.findIndex((r) => r.id === id);
          if (index === -1) return s;
          return {
            requests: s.requests.filter((r) => r.id !== id),
            lastDeclined: { request: s.requests[index], index, ...details },
          };
        }),
      undoDecline: () =>
        set((s) => {
          if (!s.lastDeclined) return s;
          const requests = [...s.requests];
          requests.splice(Math.min(s.lastDeclined.index, requests.length), 0, s.lastDeclined.request);
          return { requests, lastDeclined: null };
        }),
      cancelCall: (id) =>
        set((s) => {
          const call = s.upcoming.find((c) => c.id === id);
          if (!call) return s;
          return { upcoming: s.upcoming.filter((c) => c.id !== id), lastCancelled: call };
        }),
      undoCancel: () =>
        set((s) => {
          if (!s.lastCancelled) return s;
          return {
            upcoming: [...s.upcoming, s.lastCancelled].sort((a, b) => a.start.localeCompare(b.start)),
            lastCancelled: null,
          };
        }),
      dismissAlert: (key) => set((s) => ({ dismissedAlerts: [...new Set([...s.dismissedAlerts, key])] })),
      resetDemo: () => set(initial()),
    }),
    {
      name: "creators-app:bookings",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        setupComplete: s.setupComplete,
        availability: s.availability,
        requests: s.requests,
        upcoming: s.upcoming,
      }),
    },
  ),
);
