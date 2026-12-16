"use client";

import { WalletIcon } from "@phosphor-icons/react/dist/ssr";
import { format } from "date-fns";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";

import { callTypeLabel, formatPrice } from "./format";
import { DECLINE_REASONS, type CallRequest, type DeclineReason } from "./model";

const MESSAGE_LIMIT = 300;

export interface DeclineDetails {
  reason: DeclineReason;
  message: string;
  sendBookingLink: boolean;
}

interface DeclineDialogProps {
  request: CallRequest | null;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: (request: CallRequest, details: DeclineDetails) => void;
}

/** C36 — "Modal / Decline request". */
export function DeclineDialog({ request, submitting, onCancel, onConfirm }: DeclineDialogProps) {
  return (
    <Dialog open={request !== null} onOpenChange={(open) => !open && !submitting && onCancel()}>
      {request && (
        <DialogContent width={560} className="flex flex-col gap-[18px]">
          {/* Keyed so each request starts with a fresh form. */}
          <DeclineForm
            key={request.id}
            request={request}
            submitting={submitting}
            onCancel={onCancel}
            onConfirm={onConfirm}
          />
        </DialogContent>
      )}
    </Dialog>
  );
}

function DeclineForm({ request, submitting, onCancel, onConfirm }: DeclineDialogProps & { request: CallRequest }) {
  const id = useId();
  const [reason, setReason] = useState<DeclineReason>(DECLINE_REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendBookingLink, setSendBookingLink] = useState(true);
  const first = request.person.name.split(" ")[0];

  return (
    <form
      className="contents"
      onSubmit={(e) => {
        e.preventDefault();
        onConfirm(request, { reason, message: message.trim(), sendBookingLink });
      }}
    >
      <div className="flex flex-col gap-[3px] pr-10">
        <DialogTitle className="text-[19px] leading-[24.7px] font-semibold text-ink">
          Decline {first}’s request?
        </DialogTitle>
        <DialogDescription className="text-[13px] leading-[16.9px]">
          {format(new Date(request.start), "EEE, MMM d · h:mm a")} · {callTypeLabel(request.type)} ·{" "}
          {request.durationMin} min · {formatPrice(request.price)}
        </DialogDescription>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] leading-[16.9px] font-semibold text-fg">Reason</legend>
        <div role="radiogroup" aria-label="Reason" className="flex flex-wrap gap-2">
          {DECLINE_REASONS.map((r) => {
            const selected = reason === r;
            return (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setReason(r)}
                className={cn(
                  "h-[33px] rounded-full border px-3 text-[13px] leading-[16.9px] font-medium transition-colors",
                  selected
                    ? "border-ink bg-ink text-white"
                    : "border-border bg-surface text-fg hover:border-[#cfccd4] hover:bg-surface-sunken",
                )}
              >
                {r}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-message`} className="text-[13px] leading-[16.9px] font-semibold text-fg">
          Message for {first} <span className="ml-1 font-normal text-fg-muted">(optional)</span>
        </label>
        <p id={`${id}-help`} className="text-xs leading-[17px] text-fg-secondary">
          {first} will see this. A short note on why helps.
        </p>
        <div className="flex flex-col gap-2.5 rounded-lg border border-border px-3.5 pt-3 pb-2.5 transition-[border-color,box-shadow] focus-within:border-[1.5px] focus-within:border-ink focus-within:px-[13.5px] focus-within:pt-[11.5px] focus-within:pb-[9.5px]">
          <textarea
            id={`${id}-message`}
            aria-describedby={`${id}-help ${id}-count`}
            rows={2}
            maxLength={MESSAGE_LIMIT}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
            className="min-h-[42px] w-full resize-none bg-transparent text-sm leading-[21px] text-ink outline-none placeholder:text-[#a09fa8]"
          />
          <span id={`${id}-count`} className="self-end text-[11px] leading-[14.3px] text-fg-muted tabular-nums">
            {message.length} / {MESSAGE_LIMIT}
          </span>
        </div>
      </div>

      <div className="flex gap-2.5">
        <Checkbox
          id={`${id}-link`}
          checked={sendBookingLink}
          onCheckedChange={(v) => setSendBookingLink(v === true)}
          className="mt-px size-[18px]"
          aria-describedby={`${id}-link-help`}
        />
        <div className="flex flex-col gap-0.5">
          <label htmlFor={`${id}-link`} className="text-sm leading-[18.2px] font-medium text-ink">
            Send my booking link so {first} can pick another time
          </label>
          <p id={`${id}-link-help`} className="text-xs leading-[15.6px] text-fg-secondary">
            They’ll see your open times for the next 30 days.
          </p>
        </div>
      </div>

      <p className="flex items-center gap-2 rounded-lg bg-surface-sunken px-3 py-2.5 text-xs leading-[17px] text-fg">
        <WalletIcon className="size-3.5 shrink-0" aria-hidden="true" />
        {first} gets the {formatPrice(request.price)} back automatically. The slot opens up for others.
      </p>

      <div className="flex justify-end gap-2.5">
        <Button variant="secondary" size="md" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" size="md" loading={submitting}>
          Decline request
        </Button>
      </div>
    </form>
  );
}
