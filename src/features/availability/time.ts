/** Time helpers for weekly availability. Times are minutes from midnight (0–1440). */

export interface TimeRange {
  start: number;
  end: number;
}

export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type DayKey = (typeof DAY_KEYS)[number];

export const DAY_LABELS: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export const DAY_SHORT: Record<DayKey, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

/** Slot granularity used by the time pickers (design shows :00 / :30 options). */
export const STEP_MINUTES = 30;

function parts(minutes: number) {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  return { h12: h24 % 12 === 0 ? 12 : h24 % 12, mm: String(m % 60).padStart(2, "0"), meridiem: h24 < 12 ? "AM" : "PM" };
}

/** 600 → "10:00 AM". 1440 (end of day) → "12:00 AM". */
export function formatTime(minutes: number): string {
  const p = parts(minutes);
  return `${p.h12}:${p.mm} ${p.meridiem}`;
}

/**
 * Formats a range the way the design does: the meridiem is only repeated when it changes.
 * 600–780 → "10:00 AM – 1:00 PM";  900–1080 → "3:00 – 6:00 PM".
 */
export function formatRange({ start, end }: TimeRange): string {
  const a = parts(start);
  const b = parts(end);
  const left = a.meridiem === b.meridiem ? `${a.h12}:${a.mm}` : `${a.h12}:${a.mm} ${a.meridiem}`;
  return `${left} – ${b.h12}:${b.mm} ${b.meridiem}`;
}

export function formatRanges(ranges: TimeRange[]): string {
  return ranges.map(formatRange).join(", ");
}

export function sortRanges(ranges: TimeRange[]): TimeRange[] {
  return [...ranges].sort((a, b) => a.start - b.start);
}

export function overlaps(a: TimeRange, b: TimeRange): boolean {
  return a.start < b.end && b.start < a.end;
}

/** True when `minute` falls inside any range (start inclusive, end exclusive). */
export function isInRanges(minute: number, ranges: TimeRange[]): boolean {
  return ranges.some((r) => minute >= r.start && minute < r.end);
}

export function rangesEqual(a: TimeRange[], b: TimeRange[]): boolean {
  if (a.length !== b.length) return false;
  const sa = sortRanges(a);
  const sb = sortRanges(b);
  return sa.every((r, i) => r.start === sb[i].start && r.end === sb[i].end);
}

/** All selectable times in a day at STEP_MINUTES granularity: 0, 30, … 1410. */
export function timeOptions(): number[] {
  return Array.from({ length: 1440 / STEP_MINUTES }, (_, i) => i * STEP_MINUTES);
}

/**
 * Suggests the next free block after the day's existing hours (design: Monday + →
 * "7:00 PM – 9:00 PM" after 3:00–6:00 PM). Returns null when the day is full.
 */
export function suggestNextRange(ranges: TimeRange[], length = 120): TimeRange | null {
  const sorted = sortRanges(ranges);
  const lastEnd = sorted.length ? sorted[sorted.length - 1].end : 9 * 60;
  const start = sorted.length ? lastEnd + 60 : lastEnd;
  for (let s = Math.min(start, 1440 - STEP_MINUTES); s + STEP_MINUTES <= 1440; s += STEP_MINUTES) {
    const candidate = { start: s, end: Math.min(s + length, 1440) };
    if (!sorted.some((r) => overlaps(r, candidate))) return candidate;
  }
  for (let s = 0; s + STEP_MINUTES <= 1440; s += STEP_MINUTES) {
    const candidate = { start: s, end: s + STEP_MINUTES };
    if (!sorted.some((r) => overlaps(r, candidate))) return { start: s, end: Math.min(s + length, 1440) };
  }
  return null;
}

export type RangeError = "order" | "overlap" | null;

export function validateRange(range: TimeRange, others: TimeRange[]): RangeError {
  if (range.end <= range.start) return "order";
  if (others.some((o) => overlaps(o, range))) return "overlap";
  return null;
}
