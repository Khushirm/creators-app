"use client";

import { CalendarBlankIcon, WarningIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { differenceInCalendarDays, format, isSameMonth, isWithinInterval, parseISO, startOfDay } from "date-fns";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { callTypeLabel } from "@/features/bookings/format";
import type { UpcomingCall } from "@/features/bookings/model";

import type { UnavailableBlock } from "./model";
import { RangeCalendar } from "./range-calendar";

const NOTE_MAX = 60;

function toIso(d: Date) {
  return format(d, "yyyy-MM-dd");
}

function blockInterval(b: UnavailableBlock) {
  return { start: parseISO(b.start), end: parseISO(b.end) };
}

/** "Oct 15–18", "Oct 30 – Nov 2" or "Oct 15". */
export function formatBlockRange(b: UnavailableBlock): string {
  const { start, end } = blockInterval(b);
  if (b.start === b.end) return format(start, "MMM d");
  return isSameMonth(start, end)
    ? `${format(start, "MMM d")}–${format(end, "d")}`
    : `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
}

function DateTile({ block }: { block: UnavailableBlock }) {
  const { start, end } = blockInterval(block);
  const month = isSameMonth(start, end) ? format(start, "MMM") : `${format(start, "MMM")}–${format(end, "MMM")}`;
  const days = block.start === block.end ? format(start, "d") : `${format(start, "d")}–${format(end, "d")}`;
  return (
    <div className="flex min-w-11 flex-col items-center" aria-hidden="true">
      <span className="text-[10px] leading-[13px] font-semibold text-fg-muted uppercase">{month}</span>
      <span className="text-[15px] leading-[19.5px] font-semibold text-ink">{days}</span>
    </div>
  );
}

interface UnavailableDaysCardProps {
  blocks: UnavailableBlock[];
  upcoming: UpcomingCall[];
  today: Date;
  onChange: (blocks: UnavailableBlock[]) => void;
}

/** C5 "Card / Unavailable days" + C27 "Modal / Add unavailable days". */
export function UnavailableDaysCard({ blocks, upcoming, today, onChange }: UnavailableDaysCardProps) {
  const [open, setOpen] = useState(false);
  // Bumped on every open so the dialog starts fresh, while still animating out on close.
  const [dialogKey, setDialogKey] = useState(0);
  const sorted = [...blocks].sort((a, b) => a.start.localeCompare(b.start));

  return (
    <section aria-labelledby="unavailable-title" className="flex flex-col gap-3 rounded-2xl border border-border p-5">
      <h2 id="unavailable-title" className="text-[15px] leading-[19.5px] font-semibold text-ink">
        Unavailable days
      </h2>
      <p className="text-xs leading-[15.6px] text-fg-secondary">
        No one can book you on these days. If your AI agent is on, it still takes brand calls.
      </p>

      {sorted.length > 0 && (
        <ul className="flex flex-col gap-2">
          {sorted.map((b) => (
            <li key={b.id} className="flex items-center gap-3 rounded-lg bg-surface-sunken px-3 py-2.5">
              <DateTile block={b} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="truncate text-[13px] leading-[16.9px] font-semibold text-ink">
                  {b.note || "Unavailable"}
                </p>
                <p className="text-xs leading-[15.6px] text-fg-secondary">Unavailable all day</p>
              </div>
              <button
                type="button"
                onClick={() => onChange(blocks.filter((x) => x.id !== b.id))}
                aria-label={`Remove ${formatBlockRange(b)}${b.note ? ` (${b.note})` : ""}`}
                className="flex size-7 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-white hover:text-ink"
              >
                <XIcon className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          onClick={() => {
            setDialogKey((k) => k + 1);
            setOpen(true);
          }}
        >
          Add unavailable days
        </Button>
        <AddUnavailableDialog
          key={dialogKey}
          blocks={blocks}
          upcoming={upcoming}
          today={today}
          onAdd={(block) => {
            onChange([...blocks, block]);
            setOpen(false);
          }}
        />
      </Dialog>
    </section>
  );
}

interface AddUnavailableDialogProps {
  blocks: UnavailableBlock[];
  upcoming: UpcomingCall[];
  today: Date;
  onAdd: (block: UnavailableBlock) => void;
}

function AddUnavailableDialog({ blocks, upcoming, today, onAdd }: AddUnavailableDialogProps) {
  const noteId = useId();
  const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
  const [note, setNote] = useState("");
  const minDate = startOfDay(today);

  const isBlocked = (d: Date) => blocks.some((b) => isWithinInterval(d, blockInterval(b)));
  const start = range.start;
  const end = range.end ?? range.start;
  const overlapsExisting =
    start && end ? blocks.find((b) => blockInterval(b).start <= end && start <= blockInterval(b).end) : undefined;
  const dayCount = start && end ? differenceInCalendarDays(end, start) + 1 : 0;

  const conflicts =
    start && end
      ? upcoming
          .filter((c) => isWithinInterval(startOfDay(parseISO(c.start)), { start, end }))
          .sort((a, b) => a.start.localeCompare(b.start))
      : [];

  const visibleBlocks = blocks.filter((b) => blockInterval(b).end >= minDate);

  return (
    <DialogContent width={560} className="flex flex-col gap-[18px]">
      <div className="flex flex-col gap-1 pr-8">
        <DialogTitle className="text-xl leading-[26px] font-semibold text-ink">Add unavailable days</DialogTitle>
        <DialogDescription className="text-[13px] leading-[16.9px] text-fg-secondary">
          Pick the days you’re not available. No one can book you on these days.
        </DialogDescription>
      </div>

      <div className="rounded-xl border border-border-warm p-4">
        <RangeCalendar
          value={range}
          onChange={setRange}
          minDate={minDate}
          isBlocked={isBlocked}
          initialMonth={minDate}
        />
        {visibleBlocks.length > 0 && (
          <p className="mt-2 text-[11px] leading-[14.3px] text-fg-muted">
            {visibleBlocks
              .map((b) => `${formatBlockRange(b)} is already unavailable${b.note ? ` (${b.note})` : ""}`)
              .join(" · ")}
          </p>
        )}
      </div>

      <p
        aria-live="polite"
        className="flex items-center gap-2 rounded-lg bg-surface-warm-2 px-3 py-2.5 text-[13px] leading-[16.9px] font-semibold text-ink"
      >
        <CalendarBlankIcon className="size-3.5 shrink-0" aria-hidden="true" />
        {start && end ? (
          <span>
            {dayCount === 1
              ? format(start, "EEE, MMM d")
              : `${format(start, "EEE, MMM d")} – ${format(end, "EEE, MMM d")}`}{" "}
            · {dayCount} {dayCount === 1 ? "day" : "days"} unavailable
          </span>
        ) : (
          <span className="font-normal text-fg-secondary">Pick a start date, then an end date.</span>
        )}
      </p>

      {overlapsExisting && (
        <p role="alert" className="-mt-2 text-xs leading-4 text-danger">
          These dates overlap {formatBlockRange(overlapsExisting)}, which is already unavailable. Pick days around it.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor={noteId} className="text-xs leading-[15.6px] font-semibold text-fg">
          Note for yourself <span className="font-normal text-fg-secondary">(optional)</span>
        </label>
        <input
          id={noteId}
          value={note}
          maxLength={NOTE_MAX}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Goa shoot"
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-fg-input outline-none placeholder:text-fg-muted focus:border-ink"
        />
      </div>

      {conflicts.length > 0 && (
        <div role="status" className="flex flex-col gap-2 rounded-xl bg-warning-bg px-4 py-3.5">
          <p className="flex items-center gap-2 text-[13px] leading-[16.9px] font-semibold text-warning">
            <WarningIcon className="size-3.5" aria-hidden="true" />
            {conflicts.length} booked {conflicts.length === 1 ? "call falls" : "calls fall"} on these days
          </p>
          <ul className="flex flex-col gap-1.5">
            {conflicts.map((c) => (
              <li key={c.id} className="flex flex-wrap items-baseline gap-x-2 text-xs leading-[15.6px]">
                <span className="text-[13px] font-semibold text-ink">{c.person.name}</span>
                <span className="text-fg-secondary">
                  {format(parseISO(c.start), "EEE, MMM d · h:mm a")} · {callTypeLabel(c.type)}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[13px] leading-[19px] text-warning">
            {conflicts.length === 1 ? "This call stays" : "These calls stay"} booked. If you can’t make one, cancel it
            from Upcoming — they’ll get your booking link to pick another time.
          </p>
        </div>
      )}

      <div className="flex justify-end gap-2.5">
        <DialogClose asChild>
          <Button variant="secondary" size="md">
            Cancel
          </Button>
        </DialogClose>
        <Button
          size="md"
          disabled={!start || !end || Boolean(overlapsExisting)}
          onClick={() =>
            start && end && onAdd({ id: crypto.randomUUID(), start: toIso(start), end: toIso(end), note: note.trim() })
          }
        >
          Add unavailable days
        </Button>
      </div>
    </DialogContent>
  );
}
