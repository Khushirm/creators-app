"use client";

import { CalendarIcon, CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { format } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { bookingsApi } from "@/lib/mock/api";
import { useAuthStore } from "@/stores/auth-store";
import { useBookingsStore } from "@/stores/bookings-store";
import { useNow } from "@/stores/demo-clock";

import { activeCalls } from "./call-state";
import { CancelCallDialog } from "./cancel-call-dialog";
import { DeclineDialog, type DeclineDetails } from "./decline-dialog";
import { DetailsSheet } from "./details-sheet";
import { formatPrice } from "./format";
import { downloadIcs } from "./ics";
import { useLobby } from "./lobby-store";
import type { CallRequest, UpcomingCall } from "./model";
import { AiAgentBanner, NextCallCard } from "./next-call-card";
import { PastCallsSheet } from "./past-calls-sheet";
import { RequestCard } from "./request-card";
import { StatCards } from "./stat-cards";
import { SectionHead } from "./ui";
import { UpcomingList } from "./upcoming-list";

type DetailsSubject = { kind: "request"; item: CallRequest } | { kind: "call"; item: UpcomingCall } | null;

/** C1 — "Calls: Landing (Fans)" with the C23 / C36 / C32 / C48 / C50 interactions. */
export function BookingsDashboard() {
  const now = useNow(1000);
  const requests = useBookingsStore((s) => s.requests);
  const upcoming = useBookingsStore((s) => s.upcoming);
  const acceptRequest = useBookingsStore((s) => s.acceptRequest);
  const declineRequest = useBookingsStore((s) => s.declineRequest);
  const undoDecline = useBookingsStore((s) => s.undoDecline);
  const cancelCall = useBookingsStore((s) => s.cancelCall);
  const undoCancel = useBookingsStore((s) => s.undoCancel);
  const username = useAuthStore((s) => s.profile?.username ?? "");
  const openLobby = useLobby((s) => s.open);

  const [details, setDetails] = useState<DetailsSubject>(null);
  const [declining, setDeclining] = useState<CallRequest | null>(null);
  const [cancelling, setCancelling] = useState<UpcomingCall | null>(null);
  const [pastOpen, setPastOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const openRequests = requests.filter((r) => new Date(r.respondBy).getTime() > now.getTime());
  const calls = activeCalls(upcoming, now);
  const nextCall = calls[0];

  async function accept(request: CallRequest) {
    setBusy(request.id);
    await bookingsApi.respondToRequest();
    acceptRequest(request.id);
    setBusy(null);
    setDetails(null);
    toast.success(
      `Call booked with ${request.person.name.split(" ")[0]} · ${format(new Date(request.start), "EEE, MMM d · h:mm a")}`,
    );
  }

  async function confirmDecline(request: CallRequest, d: DeclineDetails) {
    setBusy(request.id);
    await bookingsApi.respondToRequest();
    declineRequest(request.id, d);
    setBusy(null);
    setDeclining(null);
    setDetails(null);
    toast.success(`Request declined · ${request.person.name.split(" ")[0]} is refunded ${formatPrice(request.price)}`, {
      action: { label: "Undo", onClick: undoDecline },
      duration: 6000,
    });
  }

  async function confirmCancel(call: UpcomingCall) {
    setBusy(call.id);
    await bookingsApi.respondToRequest();
    cancelCall(call.id);
    setBusy(null);
    setCancelling(null);
    setDetails(null);
    toast.success(`Call cancelled · ${call.person.name.split(" ")[0]} is refunded ${formatPrice(call.price)}`, {
      action: { label: "Undo", onClick: undoCancel },
      duration: 6000,
    });
  }

  const join = (call: UpcomingCall) => {
    setDetails(null);
    openLobby(call.id);
  };

  return (
    <div className="flex flex-col gap-8 px-4 pt-6 pb-12 sm:px-10 sm:pt-8">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h1 className="text-2xl leading-[31.2px] font-semibold text-ink">Bookings</h1>
          <p className="text-sm leading-[18.2px] text-fg-secondary">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>
        <Button asChild variant="secondary" size="md">
          <Link href="/bookings/availability">
            <CalendarIcon className="size-4" aria-hidden="true" />
            Manage availability &amp; Pricing
          </Link>
        </Button>
      </header>

      <div className="flex flex-col gap-6">
        <StatCards />
        <hr className="border-border-stat" />
      </div>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setPastOpen(true)}
              className="flex items-center gap-1 rounded-sm text-sm leading-[18.2px] font-medium text-fg hover:text-ink hover:underline"
            >
              Past calls
              <CaretRightIcon className="size-3" aria-hidden="true" />
            </button>
          </div>

          <section aria-labelledby="needs-response" className="flex flex-col gap-3">
            <SectionHead
              id="needs-response"
              title="Needs your response"
              count={openRequests.length}
              aside="Unanswered requests expire after 48h, or 2h before the call"
            />
            {openRequests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-6 py-10 text-center">
                <p className="text-sm font-semibold text-ink">You’re all caught up</p>
                <p className="mt-1 text-[13px] text-fg-secondary">New call requests from fans will appear here.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {openRequests.map((r) => (
                    <motion.div
                      key={r.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.18 } }}
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    >
                      <RequestCard
                        request={r}
                        now={now}
                        accepting={busy === r.id}
                        onAccept={() => accept(r)}
                        onDecline={() => setDeclining(r)}
                        onViewDetails={() => setDetails({ kind: "request", item: r })}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </section>

          <section aria-labelledby="upcoming" className="flex flex-col gap-3">
            <SectionHead id="upcoming" title="Upcoming" count={calls.length} />
            <UpcomingList
              calls={calls}
              now={now}
              onJoin={join}
              onDetails={(c) => setDetails({ kind: "call", item: c })}
              onCancel={setCancelling}
              onAddToCalendar={(c) => {
                downloadIcs(c, `creators.app/${username}`);
                toast.neutral(`Calendar invite downloaded for your call with ${c.person.name.split(" ")[0]}`);
              }}
            />
          </section>
        </div>

        <aside className="flex w-full flex-col gap-4 xl:w-[340px] xl:shrink-0" aria-label="Next call">
          {nextCall ? (
            <NextCallCard call={nextCall} now={now} onJoin={() => join(nextCall)} />
          ) : (
            <div className="rounded-2xl bg-ink p-5 text-sm text-fg-on-dark">No calls scheduled yet.</div>
          )}
          <AiAgentBanner />
        </aside>
      </div>

      <DetailsSheet
        subject={details}
        now={now}
        accepting={details !== null && busy === details.item.id}
        onClose={() => setDetails(null)}
        onAccept={accept}
        onDecline={(r) => setDeclining(r)}
        onCancelCall={(c) => setCancelling(c)}
        onJoin={join}
      />
      <DeclineDialog
        request={declining}
        submitting={declining !== null && busy === declining.id}
        onCancel={() => setDeclining(null)}
        onConfirm={confirmDecline}
      />
      <CancelCallDialog
        call={cancelling}
        submitting={cancelling !== null && busy === cancelling.id}
        onKeep={() => setCancelling(null)}
        onConfirm={confirmCancel}
      />
      <PastCallsSheet open={pastOpen} onOpenChange={setPastOpen} />
    </div>
  );
}
