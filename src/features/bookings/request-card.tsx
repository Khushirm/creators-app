"use client";

import { CalendarIcon, CaretRightIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";

import { Button } from "@/components/ui/button";

import { callTypeLabel, formatPrice, formatSlot } from "./format";
import type { CallRequest } from "./model";
import { CallTypeIcon, Chip, PersonAvatar } from "./ui";

export function respondInLabel(respondBy: string, now: Date): string {
  const ms = new Date(respondBy).getTime() - now.getTime();
  if (ms <= 0) return "Expired";
  const hours = ms / 3_600_000;
  return hours >= 1 ? `${Math.ceil(hours)}h` : `${Math.max(1, Math.ceil(ms / 60_000))} min`;
}

export function conflictLabel(conflicts: number): string {
  return `${conflicts} other request${conflicts > 1 ? "s" : ""} for this time`;
}

interface RequestCardProps {
  request: CallRequest;
  now: Date;
  accepting: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onViewDetails: () => void;
}

/** Fan request card (design: "Request Card" — r14, pad 20, gap 14). */
export function RequestCard({ request, now, accepting, onAccept, onDecline, onViewDetails }: RequestCardProps) {
  const { person, type, durationMin, price, start, history, conflicts } = request;
  const titleId = `${request.id}-name`;

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-3.5 rounded-2xl border border-border bg-surface p-4 transition-shadow hover:shadow-[0_2px_10px_0_rgb(0_0_0/0.04)] sm:p-5"
    >
      <div className="flex gap-3.5">
        <div className="flex min-w-0 flex-1 gap-2">
          <PersonAvatar person={person} />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 id={titleId} className="text-[15px] leading-[19.5px] font-semibold text-ink">
                {person.name}
              </h3>
              <Chip icon={<CallTypeIcon type={type} className="size-3" />}>
                {callTypeLabel(type)} · {durationMin} min
              </Chip>
            </div>
            <p className="text-[13px] leading-[16.9px] text-fg-secondary">
              {person.handle} · {history}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[15px] leading-[19.5px] font-semibold text-ink">{formatPrice(price)}</span>
          <Chip tone="warning" icon={<ClockIcon className="size-[11px]" aria-hidden="true" />}>
            Respond in {respondInLabel(request.respondBy, now)}
          </Chip>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-1.5 text-[13px] leading-[16.9px] font-medium text-fg">
          <CalendarIcon className="size-3.5 shrink-0" aria-hidden="true" />
          {formatSlot(new Date(start), durationMin)}
        </p>
        {conflicts > 0 && (
          <p className="flex w-fit items-center gap-1.5 rounded-sm bg-surface-sunken px-2 py-1 text-[11px] leading-[14.3px] font-medium text-fg">
            <ClockIcon className="size-[11px] shrink-0" aria-hidden="true" />
            {conflictLabel(conflicts)} · the first one you accept gets the slot
          </p>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onViewDetails}
          className="flex items-center gap-1 rounded-sm text-[13px] leading-[16.9px] font-medium text-fg hover:text-ink hover:underline"
        >
          View details
          <CaretRightIcon className="size-3" aria-hidden="true" />
          <span className="sr-only"> for {person.name}</span>
        </button>
        <div className="ml-auto flex gap-2.5">
          <Button variant="secondary" size="sm" onClick={onDecline} disabled={accepting}>
            Decline
          </Button>
          <Button size="sm" onClick={onAccept} loading={accepting}>
            Accept
          </Button>
        </div>
      </div>
    </article>
  );
}
