import { describe, expect, it } from "vitest";

import { availabilityEqual, copyHours, daysMatching, DEFAULT_AVAILABILITY } from "./model";

describe("copy hours", () => {
  const weekly = DEFAULT_AVAILABILITY.weekly;

  it("finds days that already share the source day's hours", () => {
    expect(daysMatching(weekly, "mon")).toEqual([]);
    const copied = copyHours(weekly, "mon", ["tue", "wed"]);
    expect(daysMatching(copied, "mon")).toEqual(["tue", "wed"]);
  });

  it("turns disabled target days on and leaves the source untouched", () => {
    const copied = copyHours(weekly, "mon", ["sun"]);
    expect(copied.sun).toEqual({ enabled: true, ranges: weekly.mon.ranges });
    expect(copied.sun.ranges).not.toBe(weekly.mon.ranges);
    expect(copied.mon).toBe(weekly.mon);
  });

  it("detects any change to availability", () => {
    expect(availabilityEqual(DEFAULT_AVAILABILITY, structuredClone(DEFAULT_AVAILABILITY))).toBe(true);
    expect(availabilityEqual(DEFAULT_AVAILABILITY, { ...DEFAULT_AVAILABILITY, timezone: "Europe/London" })).toBe(false);
    expect(
      availabilityEqual(DEFAULT_AVAILABILITY, {
        ...DEFAULT_AVAILABILITY,
        unavailable: [
          ...DEFAULT_AVAILABILITY.unavailable,
          { id: "x", start: "2026-10-20", end: "2026-10-22", note: "" },
        ],
      }),
    ).toBe(false);
  });
});
