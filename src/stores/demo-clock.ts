"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";

import { DEMO_TODAY } from "@/features/bookings/model";

/**
 * The prototype runs on a demo clock anchored to the design's "today"
 * (Mon 5 Oct 2026, 1:45 PM → Kabir's call is "in 2h 15m"). It ticks in real time,
 * and the demo panel can jump to the join window or the live state.
 */
const DEMO_START = new Date(DEMO_TODAY.year, DEMO_TODAY.month, DEMO_TODAY.day, 13, 45).getTime();

export type ClockScenario = "countdown" | "join-window" | "live";

export const SCENARIO_TIMES: Record<ClockScenario, { hours: number; minutes: number }> = {
  countdown: { hours: 13, minutes: 45 },
  "join-window": { hours: 15, minutes: 52 },
  live: { hours: 16, minutes: 2 },
};

interface ClockState {
  /** Real timestamp when the current scenario started (0 until the clock starts on the client). */
  anchorReal: number;
  /** Demo timestamp at `anchorReal`. */
  anchorDemo: number;
  scenario: ClockScenario;
  setScenario: (scenario: ClockScenario) => void;
  /** Starts ticking; called once on the client after mount. */
  start: () => void;
}

export const useDemoClock = create<ClockState>((set) => ({
  anchorReal: 0,
  anchorDemo: DEMO_START,
  scenario: "countdown",
  setScenario: (scenario) => {
    const t = SCENARIO_TIMES[scenario];
    set({
      scenario,
      anchorReal: Date.now(),
      anchorDemo: new Date(DEMO_TODAY.year, DEMO_TODAY.month, DEMO_TODAY.day, t.hours, t.minutes).getTime(),
    });
  },
  start: () => set((s) => (s.anchorReal ? s : { anchorReal: Date.now() })),
}));

export function demoNow(): Date {
  const { anchorReal, anchorDemo } = useDemoClock.getState();
  return new Date(anchorReal ? anchorDemo + (Date.now() - anchorReal) : anchorDemo);
}

/** Re-renders on an interval and whenever the scenario changes. */
export function useNow(intervalMs = 15_000): Date {
  const anchor = useDemoClock((s) => s.anchorDemo);
  const started = useDemoClock((s) => s.anchorReal !== 0);
  // Until the clock starts on the client (never during prerender) the value is the fixed design anchor.
  const [now, setNow] = useState(demoNow);

  // Jump immediately when the clock starts or the scenario changes.
  const clockKey = `${anchor}:${started}`;
  const [lastClockKey, setLastClockKey] = useState(clockKey);
  if (clockKey !== lastClockKey) {
    setLastClockKey(clockKey);
    setNow(demoNow());
  }

  useEffect(() => {
    useDemoClock.getState().start();
    const id = window.setInterval(() => setNow(demoNow()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}
