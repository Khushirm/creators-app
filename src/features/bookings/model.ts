export type CallType = "video" | "voice";

export interface Person {
  name: string;
  handle: string;
  avatar?: string;
  /** e.g. "Fan since Aug 2026" */
  fanSince?: string;
}

export interface CallRequest {
  id: string;
  person: Person;
  type: CallType;
  durationMin: number;
  price: number;
  /** ISO timestamp of the requested slot. */
  start: string;
  /** ISO timestamp after which the request expires. */
  respondBy: string;
  history: string;
  note: string;
  /** Other pending requests for the same slot. */
  conflicts: number;
}

export interface UpcomingCall {
  id: string;
  person: Person;
  type: CallType;
  durationMin: number;
  price: number;
  start: string;
}

/** Design "today": Monday 5 Oct 2026 — all copy in the frames is relative to this date. */
export const DEMO_TODAY = { year: 2026, month: 9, day: 5 } as const;

const at = (day: number, hours: number, minutes = 0) =>
  new Date(DEMO_TODAY.year, DEMO_TODAY.month, day, hours, minutes).toISOString();

/** Request/expiry times are relative to the demo clock start (Mon 5 Oct, 1:45 PM). */
export function seedRequests(): CallRequest[] {
  return [
    {
      id: "req-priya",
      person: {
        name: "Priya Sharma",
        handle: "@priya.wellness",
        avatar: "/images/people/priya.png",
        fanSince: "Aug 2026",
      },
      type: "video",
      durationMin: 30,
      price: 1500,
      start: at(8, 16),
      respondBy: at(6, 11, 45),
      history: "First-time booking",
      note: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
      conflicts: 1,
    },
    {
      id: "req-rohan",
      person: { name: "Rohan Mehta", handle: "@rohan.lifts", avatar: "/images/people/rohan.png", fanSince: "Mar 2026" },
      type: "voice",
      durationMin: 15,
      price: 800,
      start: at(9, 11),
      respondBy: at(7, 5, 45),
      history: "Booked 2 calls before",
      note: "Quick fitness Q&A, following up on your last reel.",
      conflicts: 0,
    },
  ];
}

export function seedUpcoming(): UpcomingCall[] {
  return [
    {
      id: "up-kabir",
      person: { name: "Kabir Singh", handle: "@kabir.codes", avatar: "/images/people/kabir.png" },
      type: "video",
      durationMin: 30,
      price: 1500,
      start: at(5, 16),
    },
    {
      id: "up-ananya",
      person: { name: "Ananya Rao", handle: "@ananya.reads", avatar: "/images/people/ananya.png" },
      type: "voice",
      durationMin: 15,
      price: 800,
      start: at(7, 18),
    },
    {
      id: "up-meera",
      person: { name: "Meera Iyer", handle: "@meera.makes", avatar: "/images/people/meera.png" },
      type: "video",
      durationMin: 30,
      price: 1500,
      start: at(10, 12),
    },
  ];
}

export const DECLINE_REASONS = [
  "I’m not available then",
  "Not something I offer",
  "Fully booked this week",
  "Other",
] as const;
export type DeclineReason = (typeof DECLINE_REASONS)[number];

export const JOIN_WINDOW_MINUTES = 10;
