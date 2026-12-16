"use client";

import { CheckIcon, TrashIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";

import { formatRange, STEP_MINUTES, timeOptions, validateRange, type TimeRange } from "./time";
import { TimeSelect } from "./time-select";

const START_OPTIONS = timeOptions();
const END_OPTIONS = timeOptions()
  .map((m) => m + STEP_MINUTES)
  .filter((m) => m <= 1440);

interface RangeEditorProps {
  dayLabel: string;
  initial: TimeRange;
  /** The day's other ranges (excluding the one being edited). */
  others: TimeRange[];
  onSave: (range: TimeRange) => void;
  onCancel: () => void;
  onRemove?: () => void;
}

/** C25 — "New block (editing)": start/end selects with confirm, cancel and (when editing) remove. */
export function RangeEditor({ dayLabel, initial, others, onSave, onCancel, onRemove }: RangeEditorProps) {
  const [range, setRange] = useState(initial);
  const error = validateRange(range, others);
  const clash = error === "overlap" ? others.find((o) => o.start < range.end && range.start < o.end) : undefined;

  return (
    <div className="flex flex-col gap-1">
      <div
        role="group"
        aria-label={`Edit hours for ${dayLabel}`}
        className="flex w-fit flex-wrap items-center gap-1.5 rounded-lg bg-surface-warm-2 px-1.5 py-1"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            onCancel();
          }
        }}
      >
        <TimeSelect
          label="Start time"
          value={range.start}
          options={START_OPTIONS}
          isInUse={(m) => others.some((o) => m >= o.start && m <= o.end)}
          onChange={(start) => setRange((r) => ({ start, end: r.end <= start ? Math.min(start + 60, 1440) : r.end }))}
          invalid={error !== null}
          autoFocus
        />
        <span className="text-[13px] text-fg-secondary" aria-hidden="true">
          –
        </span>
        <TimeSelect
          label="End time"
          value={range.end}
          options={END_OPTIONS}
          isInUse={(m) => others.some((o) => m > o.start && m <= o.end)}
          onChange={(end) => setRange((r) => ({ ...r, end }))}
          invalid={error !== null}
        />
        <button
          type="button"
          onClick={() => onSave(range)}
          disabled={error !== null}
          aria-label="Save hours"
          className="flex size-7 items-center justify-center rounded-md bg-ink text-white transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:text-fg-disabled"
        >
          <CheckIcon className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel"
          className="flex size-7 items-center justify-center rounded-md border border-border-warm bg-surface text-fg-secondary transition-colors hover:text-ink"
        >
          <XIcon className="size-3" />
        </button>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${formatRange(initial)}`}
            className="flex size-7 items-center justify-center rounded-md text-danger-button transition-colors hover:bg-[#fff1f1]"
          >
            <TrashIcon className="size-3.5" />
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="pl-1 text-[11px] leading-[14.3px] text-danger">
          {error === "order"
            ? "End time must be after the start time."
            : `Overlaps with ${clash ? formatRange(clash) : "other hours"}.`}
        </p>
      )}
    </div>
  );
}
