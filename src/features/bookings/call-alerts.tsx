"use client";

import { XIcon } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useBookingsStore } from "@/stores/bookings-store";
import { useNow } from "@/stores/demo-clock";

import { activeCalls, callTiming } from "./call-state";
import { CallLobby } from "./call-lobby";
import { callTypeLabel } from "./format";
import { useLobby } from "./lobby-store";
import { PersonAvatar } from "./ui";

const SNOOZE_MS = 5 * 60_000;

/**
 * C51 / C51b — "Call notification (top-right)", shown on any page once the lobby opens
 * (10 min before) and again when the call goes live. The Bookings page has its own next-call card,
 * so the notification stays out of its way there.
 */
export function CallAlerts() {
  const pathname = usePathname();
  const now = useNow(5000);
  const upcoming = useBookingsStore((s) => s.upcoming);
  const dismissed = useBookingsStore((s) => s.dismissedAlerts);
  const dismissAlert = useBookingsStore((s) => s.dismissAlert);
  const openLobby = useLobby((s) => s.open);
  const [snoozedUntil, setSnoozedUntil] = useState<Record<string, number>>({});

  const next = activeCalls(upcoming, now)[0];
  const timing = next ? callTiming(next, now) : null;
  const key = next && timing ? `${next.id}:${timing.phase}` : "";
  const visible =
    next &&
    timing &&
    (timing.phase === "join-window" || timing.phase === "live") &&
    !dismissed.includes(key) &&
    (snoozedUntil[key] ?? 0) <= now.getTime() &&
    pathname !== "/bookings";

  const first = next?.person.name.split(" ")[0] ?? "";
  const minutes = timing ? Math.max(1, Math.ceil(timing.msToStart / 60_000)) : 0;

  return (
    <>
      <AnimatePresence>
        {visible && next && timing && (
          <motion.aside
            key={key}
            role="status"
            aria-label="Call notification"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="fixed top-4 right-4 left-4 z-40 flex flex-col gap-3 rounded-3xl border border-border bg-surface p-4 shadow-[0_12px_32px_0_rgb(0_0_0/0.18)] sm:top-6 sm:left-auto sm:w-[360px]"
          >
            <div className="flex gap-3">
              <PersonAvatar person={{ ...next.person, avatar: undefined }} size={40} />
              <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <p className="flex items-center gap-1.5 text-[11px] leading-[14.3px] font-semibold tracking-[0.036em] text-fg-secondary uppercase">
                  {timing.phase === "live" ? (
                    <>
                      <span className="size-1.5 animate-pulse-dot rounded-full bg-danger-button" aria-hidden="true" />
                      <span className="text-[#be2828]">Live now</span>
                    </>
                  ) : (
                    `Starts in ${minutes} min`
                  )}
                </p>
                <p className="text-[15px] leading-[19.5px] font-semibold text-ink">
                  {timing.phase === "live"
                    ? `${first} is waiting — your call has started`
                    : `Your call with ${first} is coming up`}
                </p>
                <p className="text-xs leading-[15.6px] text-fg-secondary">
                  {next.person.name} · {callTypeLabel(next.type)} · {next.durationMin} min
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismissAlert(key)}
                aria-label="Dismiss notification"
                className="-mt-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-fg-muted hover:bg-surface-sunken hover:text-ink"
              >
                <XIcon className="size-3.5" />
              </button>
            </div>
            <div className="flex gap-2">
              {timing.phase === "live" ? (
                <>
                  <Button variant="secondary" size="sm" className="flex-1" onClick={() => dismissAlert(key)}>
                    Dismiss
                  </Button>
                  <Button variant="danger" size="sm" className="flex-1" onClick={() => openLobby(next.id)}>
                    Join now
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSnoozedUntil((s) => ({ ...s, [key]: now.getTime() + SNOOZE_MS }));
                      toast.neutral("We’ll remind you again in 5 minutes");
                    }}
                  >
                    Remind me in 5 min
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => openLobby(next.id)}>
                    Open lobby
                  </Button>
                </>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
      <CallLobby />
    </>
  );
}
