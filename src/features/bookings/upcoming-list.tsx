"use client";

import {
  CalendarPlusIcon,
  ClockIcon,
  DotsThreeIcon,
  InfoIcon,
  VideoCameraIcon,
  XCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { format, isSameDay } from "date-fns";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/cn";

import { callTiming } from "./call-state";
import { callTypeLabel, formatDuration, formatPrice, formatTimeRange } from "./format";
import type { UpcomingCall } from "./model";
import { CallTypeIcon, PersonAvatar } from "./ui";

interface UpcomingListProps {
  calls: UpcomingCall[];
  now: Date;
  onJoin: (call: UpcomingCall) => void;
  onDetails: (call: UpcomingCall) => void;
  onCancel: (call: UpcomingCall) => void;
  onAddToCalendar: (call: UpcomingCall) => void;
}

/** "Upcoming List" — r14 bordered list of 86px rows with dividers. */
export function UpcomingList({ calls, now, ...handlers }: UpcomingListProps) {
  if (calls.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-6 py-10 text-center">
        <p className="text-sm font-semibold text-ink">No upcoming calls</p>
        <p className="mt-1 text-[13px] text-fg-secondary">Accepted requests show up here.</p>
      </div>
    );
  }

  return (
    <ul className="overflow-hidden rounded-2xl border border-border">
      <AnimatePresence initial={false}>
        {calls.map((call, i) => (
          <motion.li
            key={call.id}
            layout
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cn(i > 0 && "border-t border-border")}
          >
            <UpcomingRow call={call} now={now} {...handlers} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

function UpcomingRow({
  call,
  now,
  onJoin,
  onDetails,
  onCancel,
  onAddToCalendar,
}: Omit<UpcomingListProps, "calls"> & { call: UpcomingCall }) {
  const timing = callTiming(call, now);
  const start = timing.start;
  const today = isSameDay(start, now);
  const meta = `${formatTimeRange(start, call.durationMin)} · ${callTypeLabel(call.type)} · ${call.durationMin} min · ${formatPrice(call.price)}`;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:flex-nowrap sm:px-5">
      <div
        className={cn(
          "flex size-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg",
          today ? "bg-ink" : "bg-surface-sunken",
        )}
        aria-label={format(start, "EEEE, MMMM d")}
      >
        <span
          className={cn(
            "text-[10px] leading-[13px] font-semibold tracking-[0.05em] uppercase",
            today ? "text-fg-on-dark" : "text-fg-muted",
          )}
          aria-hidden="true"
        >
          {today ? "Today" : format(start, "EEE")}
        </span>
        <span
          className={cn("text-lg leading-[23.4px] font-semibold", today ? "text-white" : "text-ink")}
          aria-hidden="true"
        >
          {format(start, "d")}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 gap-2">
        <PersonAvatar person={call.person} />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm leading-[18.2px] font-semibold text-ink">{call.person.name}</p>
          <p className="flex items-center gap-2 text-[13px] leading-[16.9px] text-fg-secondary">
            <CallTypeIcon type={call.type} className="size-[13px]" />
            <span className="truncate">{meta}</span>
          </p>
        </div>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-4">
        {timing.phase === "live" ? (
          <>
            <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#ffebeb] px-2.5 text-xs leading-[15.6px] font-medium text-[#be2828]">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-danger-button" aria-hidden="true" />
              Live
            </span>
            <Button variant="danger" size="sm" onClick={() => onJoin(call)}>
              <VideoCameraIcon className="size-3.5" aria-hidden="true" />
              Join now
            </Button>
          </>
        ) : timing.phase === "join-window" ? (
          <>
            <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#eafaf0] px-2.5 text-xs leading-[15.6px] font-medium text-success-toast">
              <ClockIcon className="size-3" aria-hidden="true" />
              Starts in {formatDuration(timing.msToStart)}
            </span>
            <Button size="sm" onClick={() => onJoin(call)}>
              <VideoCameraIcon className="size-3.5" aria-hidden="true" />
              Join
            </Button>
          </>
        ) : today ? (
          <span className="flex h-7 items-center gap-1.5 rounded-full bg-surface px-2.5 text-xs leading-[15.6px] font-medium text-fg">
            <ClockIcon className="size-3" aria-hidden="true" />
            Starts in {formatDuration(timing.msToStart)}
          </span>
        ) : (
          <Button variant="secondary" size="sm" onClick={() => onDetails(call)}>
            Details
          </Button>
        )}

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            className="flex size-[34px] items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-sunken data-[state=open]:bg-surface-sunken"
            aria-label={`More actions for the call with ${call.person.name}`}
          >
            <DotsThreeIcon weight="bold" className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => onDetails(call)}>
              <InfoIcon className="size-4" aria-hidden="true" /> View details
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onAddToCalendar(call)}>
              <CalendarPlusIcon className="size-4" aria-hidden="true" /> Add to calendar
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" onSelect={() => onCancel(call)} disabled={timing.phase === "live"}>
              <XCircleIcon className="size-4" aria-hidden="true" /> Cancel call
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
