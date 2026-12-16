import { differenceInCalendarDays, format } from "date-fns";

import type { CallType } from "./model";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 1500 → "₹1,500" */
export function formatPrice(amount: number): string {
  return `₹${inr.format(amount)}`;
}

export function callTypeLabel(type: CallType): string {
  return type === "video" ? "Video" : "Voice";
}

/** "4:00 – 4:30 PM" / "11:00 – 11:15 AM" / "11:30 AM – 12:00 PM" */
export function formatTimeRange(start: Date, durationMin: number): string {
  const end = new Date(start.getTime() + durationMin * 60_000);
  const sameMeridiem = format(start, "a") === format(end, "a");
  return `${format(start, sameMeridiem ? "h:mm" : "h:mm a")} – ${format(end, "h:mm a")}`;
}

/** "Thu, Oct 8 · 4:00 – 4:30 PM" */
export function formatSlot(start: Date, durationMin: number): string {
  return `${format(start, "EEE, MMM d")} · ${formatTimeRange(start, durationMin)}`;
}

/** Compact duration: 2h 15m · 8 min · 22h */
export function formatDuration(ms: number, style: "short" | "hours" = "short"): string {
  const totalMinutes = Math.max(0, Math.ceil(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (style === "hours") return `${Math.max(1, Math.round(ms / 3_600_000))}h`;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/** "Today", "Tomorrow" or weekday label relative to `now`. */
export function relativeDayLabel(date: Date, now: Date): string {
  const diff = differenceInCalendarDays(date, now);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return format(date, "EEE, MMM d");
}
