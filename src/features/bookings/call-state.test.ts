import { describe, expect, it } from "vitest";

import { activeCalls, callTiming } from "./call-state";
import { formatDuration, formatPrice, formatSlot, formatTimeRange } from "./format";
import { seedUpcoming } from "./model";

const call = { start: "2026-10-05T16:00:00+05:30", durationMin: 30 };
const at = (hhmm: string) => new Date(`2026-10-05T${hhmm}:00+05:30`);

describe("callTiming", () => {
  it.each([
    ["13:45", "scheduled"],
    ["15:50", "join-window"],
    ["15:52", "join-window"],
    ["16:00", "live"],
    ["16:29", "live"],
    ["16:30", "ended"],
  ] as const)("at %s the call is %s", (time, phase) => {
    expect(callTiming(call, at(time)).phase).toBe(phase);
  });

  it("opens the lobby 10 minutes early", () => {
    const t = callTiming(call, at("13:45"));
    expect(t.opensAt).toEqual(at("15:50"));
    expect(formatDuration(t.msToStart)).toBe("2h 15m");
  });

  it("drops ended calls and sorts the rest", () => {
    const calls = seedUpcoming();
    const active = activeCalls([...calls].reverse(), new Date("2026-10-05T17:00:00+05:30"));
    expect(active.map((c) => c.person.name)).not.toContain(calls[0].person.name);
    expect(active.map((c) => c.start)).toEqual([...active.map((c) => c.start)].sort());
  });
});

describe("booking formatters", () => {
  it("formats prices in rupees", () => {
    expect(formatPrice(1500)).toBe("₹1,500");
    expect(formatPrice(150000)).toBe("₹1,50,000");
  });

  it("formats slots like the design", () => {
    const start = new Date("2026-10-08T16:00:00+05:30");
    expect(formatTimeRange(start, 30)).toBe("4:00 – 4:30 PM");
    expect(formatSlot(start, 30)).toBe("Thu, Oct 8 · 4:00 – 4:30 PM");
    expect(formatTimeRange(new Date("2026-10-08T11:30:00+05:30"), 30)).toBe("11:30 AM – 12:00 PM");
  });

  it("formats durations", () => {
    expect(formatDuration(8 * 60_000)).toBe("8 min");
    expect(formatDuration(2 * 3_600_000)).toBe("2h");
    expect(formatDuration(22 * 3_600_000, "hours")).toBe("22h");
  });
});
