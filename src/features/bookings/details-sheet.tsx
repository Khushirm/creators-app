"use client";

import { CalendarIcon, ClockIcon, WalletIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { Dialog as RadixDialog } from "radix-ui";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, SheetContent } from "@/components/ui/dialog";

import { callTiming } from "./call-state";
import { callTypeLabel, formatPrice, formatSlot } from "./format";
import type { CallRequest, UpcomingCall } from "./model";
import { conflictLabel, respondInLabel } from "./request-card";
import { CallTypeIcon, Chip, PersonAvatar } from "./ui";

type Subject = { kind: "request"; item: CallRequest } | { kind: "call"; item: UpcomingCall };

interface DetailsSheetProps {
  subject: Subject | null;
  now: Date;
  onClose: () => void;
  onAccept: (request: CallRequest) => void;
  onDecline: (request: CallRequest) => void;
  onCancelCall: (call: UpcomingCall) => void;
  onJoin: (call: UpcomingCall) => void;
  accepting: boolean;
}

/** C23 — "Panel / Fan request details" (500px right panel). Also used for booked calls. */
export function DetailsSheet({
  subject,
  now,
  onClose,
  onAccept,
  onDecline,
  onCancelCall,
  onJoin,
  accepting,
}: DetailsSheetProps) {
  return (
    <Dialog open={subject !== null} onOpenChange={(open) => !open && onClose()}>
      {subject && (
        <SheetContent aria-describedby={undefined}>
          <SheetBody subject={subject} now={now} />
          <footer className="mx-7 flex items-center justify-end gap-2.5 border-t border-border pt-4 pb-7">
            {subject.kind === "request" ? (
              <>
                <Button variant="danger-outline" size="md" onClick={() => onDecline(subject.item)} disabled={accepting}>
                  Decline
                </Button>
                <Button size="md" onClick={() => onAccept(subject.item)} loading={accepting}>
                  Accept
                </Button>
              </>
            ) : (
              <CallFooter call={subject.item} now={now} onCancel={onCancelCall} onJoin={onJoin} />
            )}
          </footer>
        </SheetContent>
      )}
    </Dialog>
  );
}

function CallFooter({
  call,
  now,
  onCancel,
  onJoin,
}: {
  call: UpcomingCall;
  now: Date;
  onCancel: (call: UpcomingCall) => void;
  onJoin: (call: UpcomingCall) => void;
}) {
  const phase = callTiming(call, now).phase;
  return (
    <>
      {phase !== "live" && (
        <Button variant="danger-outline" size="md" onClick={() => onCancel(call)}>
          Cancel call
        </Button>
      )}
      {phase === "scheduled" ? (
        <RadixDialog.Close asChild>
          <Button size="md">Done</Button>
        </RadixDialog.Close>
      ) : (
        <Button variant={phase === "live" ? "danger" : "primary"} size="md" onClick={() => onJoin(call)}>
          {phase === "live" ? "Join now" : "Join call"}
        </Button>
      )}
    </>
  );
}

function SheetBody({ subject, now }: { subject: Subject; now: Date }) {
  const { item } = subject;
  const { person } = item;
  const first = person.name.split(" ")[0];
  const start = new Date(item.start);

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-7 pb-5">
      <header className="flex gap-3.5">
        <PersonAvatar person={person} size={52} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <RadixDialog.Title className="text-[19px] leading-[24.7px] font-semibold text-ink">
            {person.name}
          </RadixDialog.Title>
          <p className="text-[13px] leading-[16.9px] text-fg-secondary">
            {person.handle}
            {person.fanSince && ` · Fan since ${person.fanSince}`}
          </p>
          <div className="mt-0.5 flex flex-wrap gap-1.5">
            {subject.kind === "request" ? (
              <>
                <Chip tone="muted">{subject.item.history}</Chip>
                <Chip tone="warning" icon={<ClockIcon className="size-[11px]" aria-hidden="true" />}>
                  Respond in {respondInLabel(subject.item.respondBy, now)}
                </Chip>
              </>
            ) : (
              <Chip tone="muted">Booked</Chip>
            )}
          </div>
        </div>
        <RadixDialog.Close
          className="-mt-1 -mr-1 flex size-8 shrink-0 items-center justify-center rounded-md text-fg-secondary transition-colors hover:bg-surface-sunken hover:text-ink"
          aria-label="Close"
        >
          <XIcon className="size-4" />
        </RadixDialog.Close>
      </header>

      <hr className="border-border" />

      <dl className="flex flex-col gap-3.5">
        <DetailRow icon={<CallTypeIcon type={item.type} className="size-[15px]" />} label="Call">
          {callTypeLabel(item.type)} call · {item.durationMin} min
        </DetailRow>
        <DetailRow
          icon={<CalendarIcon className="size-[15px]" aria-hidden="true" />}
          label="When"
          note={
            subject.kind === "request" && subject.item.conflicts > 0
              ? `${conflictLabel(subject.item.conflicts)} — the first one you accept gets the slot`
              : undefined
          }
        >
          {formatSlot(start, item.durationMin)} IST
        </DetailRow>
        <DetailRow
          icon={<WalletIcon className="size-[15px]" aria-hidden="true" />}
          label="Payment"
          note={
            subject.kind === "request"
              ? `Held safely until you accept. Refunded to ${first} automatically if you decline.`
              : `Paid out to your wallet after the call.`
          }
        >
          {formatPrice(item.price)} paid
        </DetailRow>
      </dl>

      {subject.kind === "request" && subject.item.note && (
        <div className="flex flex-col gap-1.5 rounded-xl bg-surface-sunken px-4 py-3.5">
          <p className="text-xs leading-[15.6px] font-semibold text-fg-secondary">Message from {first}</p>
          <p className="text-sm leading-[21px] text-ink">“{subject.item.note}”</p>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  icon,
  label,
  note,
  children,
}: {
  icon: ReactNode;
  label: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-fg">
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <dt className="text-xs leading-[15.6px] text-fg-secondary">{label}</dt>
        <dd className="text-sm leading-[18.2px] font-semibold text-ink">{children}</dd>
        {note && <dd className="text-xs leading-[17px] text-fg-muted">{note}</dd>}
      </div>
    </div>
  );
}
