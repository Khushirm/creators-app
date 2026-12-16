import { DAY_KEYS, rangesEqual, type DayKey, type TimeRange } from "./time";

export interface DayAvailability {
  enabled: boolean;
  ranges: TimeRange[];
}

export interface UnavailableBlock {
  id: string;
  /** Inclusive ISO dates (yyyy-MM-dd). */
  start: string;
  end: string;
  note: string;
}

export interface BookingRules {
  bufferMinutes: number;
  noticeHours: number;
  horizonDays: number;
}

export interface Availability {
  timezone: string;
  weekly: Record<DayKey, DayAvailability>;
  unavailable: UnavailableBlock[];
  rules: BookingRules;
}

export const RECOMMENDED_RULES: BookingRules = { bufferMinutes: 15, noticeHours: 24, horizonDays: 30 };

export const RULE_OPTIONS = {
  bufferMinutes: [
    { value: 0, label: "No break" },
    { value: 5, label: "5 min" },
    { value: 10, label: "10 min" },
    { value: 15, label: "15 min" },
    { value: 30, label: "30 min" },
  ],
  noticeHours: [
    { value: 2, label: "2 hours" },
    { value: 12, label: "12 hours" },
    { value: 24, label: "24 hours" },
    { value: 48, label: "48 hours" },
  ],
  horizonDays: [
    { value: 7, label: "7 days ahead" },
    { value: 14, label: "14 days ahead" },
    { value: 30, label: "30 days ahead" },
    { value: 60, label: "60 days ahead" },
  ],
} as const;

export const TIMEZONES = [
  { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (GST)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT)" },
  { value: "Europe/London", label: "Europe/London (GMT)" },
  { value: "America/New_York", label: "America/New_York (ET)" },
];

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/** The schedule shown in the design (C5 — Availability tab). */
export const DEFAULT_AVAILABILITY: Availability = {
  timezone: "Asia/Kolkata",
  weekly: {
    mon: {
      enabled: true,
      ranges: [
        { start: h(10), end: h(13) },
        { start: h(15), end: h(18) },
      ],
    },
    tue: {
      enabled: true,
      ranges: [
        { start: h(10), end: h(13) },
        { start: h(14), end: h(18) },
      ],
    },
    wed: { enabled: true, ranges: [{ start: h(10), end: h(18) }] },
    thu: {
      enabled: true,
      ranges: [
        { start: h(11), end: h(13) },
        { start: h(14), end: h(18) },
      ],
    },
    fri: { enabled: true, ranges: [{ start: h(10), end: h(16) }] },
    sat: { enabled: true, ranges: [{ start: h(11), end: h(14) }] },
    sun: { enabled: false, ranges: [] },
  },
  unavailable: [{ id: "travel", start: "2026-10-15", end: "2026-10-18", note: "Travelling" }],
  rules: RECOMMENDED_RULES,
};

export function rulesEqual(a: BookingRules, b: BookingRules): boolean {
  return a.bufferMinutes === b.bufferMinutes && a.noticeHours === b.noticeHours && a.horizonDays === b.horizonDays;
}

export function weeklyEqual(a: Availability["weekly"], b: Availability["weekly"]): boolean {
  return DAY_KEYS.every((d) => a[d].enabled === b[d].enabled && rangesEqual(a[d].ranges, b[d].ranges));
}

export function unavailableEqual(a: UnavailableBlock[], b: UnavailableBlock[]): boolean {
  return (
    a.length === b.length &&
    a.every((u, i) => {
      const v = b[i];
      return u.id === v.id && u.start === v.start && u.end === v.end && u.note === v.note;
    })
  );
}

export function availabilityEqual(a: Availability, b: Availability): boolean {
  return (
    a.timezone === b.timezone &&
    weeklyEqual(a.weekly, b.weekly) &&
    rulesEqual(a.rules, b.rules) &&
    unavailableEqual(a.unavailable, b.unavailable)
  );
}

/** Days (other than `source`) whose hours already match the source day — used by "Copy". */
export function daysMatching(weekly: Availability["weekly"], source: DayKey): DayKey[] {
  const src = weekly[source];
  return DAY_KEYS.filter(
    (d) => d !== source && weekly[d].enabled && src.enabled && rangesEqual(weekly[d].ranges, src.ranges),
  );
}

export function copyHours(weekly: Availability["weekly"], source: DayKey, targets: DayKey[]): Availability["weekly"] {
  const next = { ...weekly };
  for (const t of targets) {
    next[t] = { enabled: true, ranges: weekly[source].ranges.map((r) => ({ ...r })) };
  }
  return next;
}
