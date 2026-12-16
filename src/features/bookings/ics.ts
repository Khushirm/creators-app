import type { UpcomingCall } from "./model";
import { callTypeLabel } from "./format";

const stamp = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

/** Builds an RFC 5545 calendar event for a booked call. */
export function callToIcs(call: UpcomingCall, creatorUrl: string): string {
  const start = new Date(call.start);
  const end = new Date(start.getTime() + call.durationMin * 60_000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Creators.app//Bookings//EN",
    "BEGIN:VEVENT",
    `UID:${call.id}@creators.app`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${callTypeLabel(call.type)} call with ${call.person.name}`,
    `DESCRIPTION:1:1 ${callTypeLabel(call.type).toLowerCase()} call booked via ${creatorUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(call: UpcomingCall, creatorUrl: string) {
  const blob = new Blob([callToIcs(call, creatorUrl)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `call-${call.person.name.toLowerCase().replace(/\s+/g, "-")}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
