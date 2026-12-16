"use client";

import { ClockCounterClockwiseIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { format } from "date-fns";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/cn";
import { useDemoClock, useNow, type ClockScenario } from "@/stores/demo-clock";

const SCENARIOS: { value: ClockScenario; label: string; hint: string }[] = [
  { value: "countdown", label: "1:45 PM", hint: "Call in 2h 15m" },
  { value: "join-window", label: "3:52 PM", hint: "Lobby open" },
  { value: "live", label: "4:02 PM", hint: "Call is live" },
];

/**
 * Reviewer tool: the prototype runs on a clock anchored to the design's "today" (Mon, Oct 5).
 * Jumping the clock shows the next-call states from the design (C1, C48, C50, C51, C51b).
 */
export function DemoControls() {
  const [open, setOpen] = useState(false);
  const scenario = useDemoClock((s) => s.scenario);
  const setScenario = useDemoClock((s) => s.setScenario);
  const now = useNow(15_000);
  const pathname = usePathname();

  // Availability has no time-dependent UI, and the pill would cover its content.
  if (pathname.startsWith("/bookings/availability")) return null;

  return (
    <div className="fixed bottom-4 left-4 z-30 lg:left-[290px]">
      {open ? (
        <div
          role="dialog"
          aria-label="Demo clock"
          className="flex w-[260px] animate-pop-in flex-col gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-popover"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[13px] font-semibold text-ink">Demo clock</p>
              <p className="text-xs text-fg-secondary">{format(now, "EEE, MMM d · h:mm a")}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close demo clock"
              className="flex size-7 items-center justify-center rounded-md text-fg-muted hover:bg-surface-sunken hover:text-ink"
            >
              <XIcon className="size-3.5" />
            </button>
          </div>
          <div role="radiogroup" aria-label="Jump to" className="flex flex-col gap-1">
            {SCENARIOS.map((s) => (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={scenario === s.value}
                onClick={() => setScenario(s.value)}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-[13px] transition-colors",
                  scenario === s.value
                    ? "border-ink bg-ink text-white"
                    : "border-border text-fg hover:bg-surface-sunken",
                )}
              >
                <span className="font-semibold">{s.label}</span>
                <span className={scenario === s.value ? "text-fg-on-dark" : "text-fg-secondary"}>{s.hint}</span>
              </button>
            ))}
          </div>
          <p className="text-[11px] leading-[15px] text-fg-muted">
            Times follow the design’s “today” and keep ticking in real time.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-9 items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-fg shadow-popover transition-colors hover:bg-surface-sunken"
        >
          <ClockCounterClockwiseIcon className="size-4" aria-hidden="true" />
          Demo clock · {format(now, "h:mm a")}
        </button>
      )}
    </div>
  );
}
