"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { useRef, useState, type KeyboardEvent } from "react";

import { cn } from "@/lib/cn";

export interface DateRange {
  start: Date;
  end: Date;
}

interface RangeCalendarProps {
  value: { start: Date | null; end: Date | null };
  onChange: (value: { start: Date | null; end: Date | null }) => void;
  minDate: Date;
  isBlocked: (day: Date) => boolean;
  initialMonth: Date;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/**
 * Month grid for picking a date range (design: "Calendar" in C27). First click sets the start,
 * second click the end; a click before the start restarts. Arrow keys move focus by day/week.
 */
export function RangeCalendar({ value, onChange, minDate, isBlocked, initialMonth }: RangeCalendarProps) {
  const [month, setMonth] = useState(startOfMonth(initialMonth));
  const [hover, setHover] = useState<Date | null>(null);
  const [focused, setFocused] = useState<Date>(
    value.start ?? (isAfter(initialMonth, minDate) ? initialMonth : minDate),
  );
  const gridRef = useRef<HTMLDivElement>(null);

  const gridStart = startOfWeek(month, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: endOfMonth(month) });
  const canGoBack = isAfter(month, startOfMonth(minDate));

  const disabled = (d: Date) => isBefore(d, minDate) || isBlocked(d);

  // The visible span: the chosen range, or a preview from the start to the hovered day.
  const previewEnd = value.start && !value.end && hover && !isBefore(hover, value.start) ? hover : null;
  const spanStart = value.start;
  const spanEnd = value.end ?? previewEnd ?? value.start;

  const pick = (d: Date) => {
    if (disabled(d)) return;
    if (!value.start || value.end || isBefore(d, value.start)) onChange({ start: d, end: null });
    else onChange({ start: value.start, end: d });
  };

  const moveFocus = (next: Date) => {
    if (isBefore(next, minDate)) return;
    if (!isSameMonth(next, month)) setMonth(startOfMonth(next));
    setFocused(next);
    requestAnimationFrame(() =>
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${format(next, "yyyy-MM-dd")}"]`)?.focus(),
    );
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, d: Date) => {
    const deltas: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in deltas) {
      e.preventDefault();
      moveFocus(addDays(d, deltas[e.key]));
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setMonth((m) => subMonths(m, 1))}
          disabled={!canGoBack}
          aria-label="Previous month"
          className="flex size-7 items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-sunken disabled:cursor-not-allowed disabled:text-fg-disabled disabled:hover:bg-transparent"
        >
          <CaretLeftIcon className="size-3.5" />
        </button>
        <p aria-live="polite" className="flex-1 text-center text-sm leading-[18.2px] font-semibold text-ink">
          {format(month, "MMMM yyyy")}
        </p>
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          aria-label="Next month"
          className="flex size-7 items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-sunken"
        >
          <CaretRightIcon className="size-3.5" />
        </button>
      </div>

      <div role="group" aria-label={format(month, "MMMM yyyy")} ref={gridRef} onMouseLeave={() => setHover(null)}>
        <div aria-hidden="true" className="grid grid-cols-7">
          {WEEKDAYS.map((w) => (
            <span
              key={w}
              className="flex h-6 items-center justify-center text-[11px] leading-[14.3px] font-medium text-fg-muted"
            >
              {w}
            </span>
          ))}
        </div>
        <div className="mt-1.5 grid grid-cols-7 gap-y-1.5">
          {days.map((d) => {
            if (!isSameMonth(d, month)) return <span key={d.toISOString()} aria-hidden="true" />;
            const off = disabled(d);
            const isStart = spanStart !== null && isSameDay(d, spanStart);
            const isEnd = spanEnd !== null && isSameDay(d, spanEnd);
            const inSpan = spanStart !== null && spanEnd !== null && !isBefore(d, spanStart) && !isAfter(d, spanEnd);
            const isEdge = isStart || isEnd;
            const committed = value.end !== null || !previewEnd;

            return (
              <button
                key={d.toISOString()}
                type="button"
                data-date={format(d, "yyyy-MM-dd")}
                tabIndex={isSameDay(d, focused) ? 0 : -1}
                disabled={off}
                aria-pressed={inSpan}
                aria-label={format(d, "EEEE, MMMM d")}
                onClick={() => pick(d)}
                onMouseEnter={() => setHover(d)}
                onFocus={() => setFocused(d)}
                onKeyDown={(e) => onKeyDown(e, d)}
                className={cn(
                  "relative flex h-9 items-center justify-center text-[13px] leading-[16.9px] font-medium outline-none",
                  "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1",
                  off ? "cursor-not-allowed text-[#c8c7cf]" : "text-ink",
                  !off && !inSpan && "rounded-lg hover:bg-surface-sunken",
                  inSpan && !isEdge && (committed ? "bg-border" : "bg-surface-sunken"),
                  isEdge && "bg-ink text-white",
                  isStart && "rounded-l-lg",
                  isEnd && "rounded-r-lg",
                )}
              >
                {format(d, "d")}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
