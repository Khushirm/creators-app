import { describe, expect, it } from "vitest";

import { formatRange, formatTime, isInRanges, overlaps, rangesEqual, suggestNextRange, validateRange } from "./time";

const r = (start: number, end: number) => ({ start: start * 60, end: end * 60 });

describe("formatting", () => {
  it("formats minutes as 12-hour times", () => {
    expect(formatTime(0)).toBe("12:00 AM");
    expect(formatTime(10 * 60)).toBe("10:00 AM");
    expect(formatTime(12 * 60 + 30)).toBe("12:30 PM");
    expect(formatTime(1440)).toBe("12:00 AM");
  });

  it("only repeats the meridiem when it changes (as in the design)", () => {
    expect(formatRange(r(10, 13))).toBe("10:00 AM – 1:00 PM");
    expect(formatRange(r(15, 18))).toBe("3:00 – 6:00 PM");
  });
});

describe("range logic", () => {
  it("treats touching ranges as non-overlapping", () => {
    expect(overlaps(r(10, 13), r(13, 15))).toBe(false);
    expect(overlaps(r(10, 13), r(12, 15))).toBe(true);
  });

  it("checks membership with an exclusive end", () => {
    expect(isInRanges(10 * 60, [r(10, 13)])).toBe(true);
    expect(isInRanges(13 * 60, [r(10, 13)])).toBe(false);
  });

  it("compares ranges regardless of order", () => {
    expect(rangesEqual([r(15, 18), r(10, 13)], [r(10, 13), r(15, 18)])).toBe(true);
    expect(rangesEqual([r(10, 13)], [r(10, 14)])).toBe(false);
  });

  it("validates order and overlap", () => {
    expect(validateRange(r(13, 10), [])).toBe("order");
    expect(validateRange(r(12, 14), [r(10, 13)])).toBe("overlap");
    expect(validateRange(r(19, 21), [r(10, 13), r(15, 18)])).toBeNull();
  });

  it("suggests the next free two hours after the last block", () => {
    expect(suggestNextRange([r(10, 13), r(15, 18)])).toEqual(r(19, 21));
    expect(suggestNextRange([])).toEqual(r(9, 11));
  });

  it("falls back to an earlier gap when the evening is full", () => {
    expect(suggestNextRange([r(10, 24)])).toEqual(r(0, 2));
    expect(suggestNextRange([r(0, 24)])).toBeNull();
  });
});
