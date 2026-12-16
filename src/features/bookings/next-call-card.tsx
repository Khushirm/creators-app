"use client";

import { CaretRightIcon, SparkleIcon } from "@phosphor-icons/react/dist/ssr";
import { format } from "date-fns";
import Link from "next/link";

import { cn } from "@/lib/cn";

import { callTiming } from "./call-state";
import { callTypeLabel, formatDuration, relativeDayLabel } from "./format";
import type { UpcomingCall } from "./model";
import { PersonAvatar } from "./ui";

/** "Next Call Card" — dark r14 card with three states: countdown (C1), join window (C48) and live (C50). */
export function NextCallCard({ call, now, onJoin }: { call: UpcomingCall; now: Date; onJoin: () => void }) {
  const t = callTiming(call, now);
  const first = call.person.name.split(" ")[0];
  const minutesIn = Math.floor(t.msSinceStart / 60_000);

  const status =
    t.phase === "live"
      ? minutesIn < 1
        ? "Started just now"
        : `Started ${minutesIn} min ago`
      : `in ${formatDuration(t.msToStart)}`;

  const hint =
    t.phase === "live"
      ? `${first} is waiting for you.`
      : t.phase === "join-window"
        ? `Check your camera and mic in the lobby before ${first} joins.`
        : "You can join 10 minutes before the call.";

  return (
    <section aria-labelledby="next-call-title" className="flex flex-col gap-3.5 rounded-2xl bg-ink p-5 text-white">
      <div className="flex items-center justify-between gap-2">
        <span
          id="next-call-title"
          className="flex h-[22px] items-center gap-1.5 rounded-full bg-ink-soft px-2.5 text-[11px] leading-[14.3px] font-medium text-fg-on-dark"
        >
          {t.phase === "live" && <span className="size-1.5 animate-pulse-dot rounded-full bg-danger-badge" />}
          {t.phase === "live" ? "Live now" : "Next call"}
        </span>
        <span className="text-xs leading-[15.6px] font-medium text-fg-on-dark tabular-nums" aria-live="polite">
          {status}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <PersonAvatar person={{ ...call.person, avatar: undefined }} size={40} tone="dark" />
        <div className="flex min-w-0 flex-col gap-[3px]">
          <p className="text-[15px] leading-[19.5px] font-semibold">{call.person.name}</p>
          <p className="text-xs leading-[15.6px] text-fg-on-dark">
            {relativeDayLabel(t.start, now)} · {format(t.start, "h:mm a")} · {callTypeLabel(call.type)} ·{" "}
            {call.durationMin} min
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onJoin}
        disabled={t.phase === "scheduled"}
        className={cn(
          "h-[33px] rounded-lg text-[13px] leading-[16.9px] font-semibold transition-[background-color,transform] active:not-disabled:scale-[0.985]",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
          t.phase === "scheduled" && "cursor-not-allowed bg-ink-soft text-fg-on-dark",
          t.phase === "join-window" && "bg-white text-ink hover:bg-[#ececef]",
          t.phase === "live" && "bg-danger-button text-white hover:bg-[#c83c3c]",
        )}
      >
        {t.phase === "scheduled"
          ? `Opens at ${format(t.opensAt, "h:mm a")}`
          : t.phase === "live"
            ? "Join now"
            : "Join call"}
      </button>

      <p className="text-[11px] leading-[14.3px] text-fg-muted">{hint}</p>
    </section>
  );
}

export function AiAgentBanner() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3">
      <SparkleIcon className="size-4 shrink-0 text-ink" aria-hidden="true" />
      <p className="flex-1 text-[13px] leading-[16.9px] font-medium text-ink">
        Your AI agent spoke with 2 brands — Zomato and Lenskart
      </p>
      <Link
        href="/brands"
        className="flex shrink-0 items-center gap-1 rounded-sm text-[13px] leading-[16.9px] font-semibold text-ink hover:underline"
      >
        View all
        <CaretRightIcon className="size-3" aria-hidden="true" />
      </Link>
    </div>
  );
}
