"use client";

import { WalletIcon } from "@phosphor-icons/react/dist/ssr";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

import { callTypeLabel, formatPrice } from "./format";
import type { UpcomingCall } from "./model";

interface CancelCallDialogProps {
  call: UpcomingCall | null;
  submitting: boolean;
  onKeep: () => void;
  onConfirm: (call: UpcomingCall) => void;
}

/** Confirmation for "⋯ → Cancel call" on an upcoming call (440px confirmation modal). */
export function CancelCallDialog({ call, submitting, onKeep, onConfirm }: CancelCallDialogProps) {
  const first = call?.person.name.split(" ")[0] ?? "";
  return (
    <Dialog open={call !== null} onOpenChange={(open) => !open && !submitting && onKeep()}>
      {call && (
        <DialogContent width={440} hideClose className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <DialogTitle className="text-[19px] leading-[24.7px] font-semibold">
              Cancel your call with {first}?
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-[16.9px]">
              {format(new Date(call.start), "EEE, MMM d · h:mm a")} · {callTypeLabel(call.type)} · {call.durationMin}{" "}
              min · {formatPrice(call.price)}
            </DialogDescription>
          </div>
          <p className="flex items-start gap-2 rounded-lg bg-surface-sunken px-3 py-2.5 text-xs leading-[17px] text-fg">
            <WalletIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {first} gets the {formatPrice(call.price)} back automatically, plus your booking link to pick another time.
          </p>
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" size="md" onClick={onKeep} disabled={submitting} autoFocus>
              Keep call
            </Button>
            <Button variant="danger" size="md" onClick={() => onConfirm(call)} loading={submitting}>
              Cancel call
            </Button>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
