"use client";

import { useBookingsStore } from "@/stores/bookings-store";

import { BookingsDashboard } from "./bookings-dashboard";
import { BookingsIntro } from "./bookings-intro";

/** First-time creators see the intro (C0) until they save their hours; then the calls dashboard (C1). */
export function BookingsPage() {
  const setupComplete = useBookingsStore((s) => s.setupComplete);
  return setupComplete ? <BookingsDashboard /> : <BookingsIntro />;
}
