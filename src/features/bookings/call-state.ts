import { JOIN_WINDOW_MINUTES, type UpcomingCall } from "./model";

export type CallPhase = "scheduled" | "join-window" | "live" | "ended";

export interface CallTiming {
  phase: CallPhase;
  start: Date;
  end: Date;
  /** When the lobby opens (start − 10 min). */
  opensAt: Date;
  /** ms until start (negative once started). */
  msToStart: number;
  /** ms since start (0 before start). */
  msSinceStart: number;
}

export function callTiming(call: Pick<UpcomingCall, "start" | "durationMin">, now: Date): CallTiming {
  const start = new Date(call.start);
  const end = new Date(start.getTime() + call.durationMin * 60_000);
  const opensAt = new Date(start.getTime() - JOIN_WINDOW_MINUTES * 60_000);
  const t = now.getTime();

  let phase: CallPhase = "scheduled";
  if (t >= end.getTime()) phase = "ended";
  else if (t >= start.getTime()) phase = "live";
  else if (t >= opensAt.getTime()) phase = "join-window";

  return {
    phase,
    start,
    end,
    opensAt,
    msToStart: start.getTime() - t,
    msSinceStart: Math.max(0, t - start.getTime()),
  };
}

/** Upcoming calls that haven't ended, soonest first. */
export function activeCalls(calls: UpcomingCall[], now: Date): UpcomingCall[] {
  return calls.filter((c) => callTiming(c, now).phase !== "ended").sort((a, b) => a.start.localeCompare(b.start));
}
