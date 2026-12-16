"use client";

import { PlusIcon, ShieldIcon } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/cn";

import { CopyHoursPopover } from "./copy-hours-popover";
import { copyHours, type Availability } from "./model";
import { RangeEditor } from "./range-editor";
import { DAY_KEYS, DAY_LABELS, formatRange, sortRanges, suggestNextRange, type DayKey, type TimeRange } from "./time";

type Weekly = Availability["weekly"];

/** Which block is open in the inline editor: an existing range (by index) or a new one. */
type Editing = { day: DayKey; index: number | "new" } | null;

const DEFAULT_DAY_HOURS: TimeRange = { start: 10 * 60, end: 18 * 60 };

interface WeeklyHoursCardProps {
  weekly: Weekly;
  onChange: (weekly: Weekly) => void;
}

/** C5 "Card / Weekly hours" with C25 inline editing and C26 copy. */
export function WeeklyHoursCard({ weekly, onChange }: WeeklyHoursCardProps) {
  const [editing, setEditing] = useState<Editing>(null);

  const setDay = (day: DayKey, next: Weekly[DayKey]) => onChange({ ...weekly, [day]: next });

  const toggleDay = (day: DayKey, enabled: boolean) => {
    const current = weekly[day];
    setDay(day, { enabled, ranges: enabled && current.ranges.length === 0 ? [DEFAULT_DAY_HOURS] : current.ranges });
    if (!enabled && editing?.day === day) setEditing(null);
  };

  const saveRange = (day: DayKey, index: number | "new", range: TimeRange) => {
    const ranges = [...weekly[day].ranges];
    if (index === "new") ranges.push(range);
    else ranges[index] = range;
    setDay(day, { enabled: true, ranges: sortRanges(ranges) });
    setEditing(null);
  };

  const removeRange = (day: DayKey, index: number) => {
    const ranges = weekly[day].ranges.filter((_, i) => i !== index);
    // Removing the last block turns the day off rather than leaving an "on" day with no hours.
    setDay(day, { enabled: ranges.length > 0, ranges });
    setEditing(null);
  };

  return (
    <section
      aria-labelledby="weekly-hours-title"
      className="flex flex-col gap-[18px] rounded-2xl border border-border p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="weekly-hours-title" className="text-base leading-[20.8px] font-semibold text-ink">
          Weekly hours
        </h2>
        <p className="text-[13px] leading-[18px] text-fg-secondary">
          Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow
          your AI agent’s hours while it’s on.
        </p>
      </div>

      <ul className="flex flex-col divide-y divide-border">
        {DAY_KEYS.map((day) => {
          const { enabled, ranges } = weekly[day];
          const isEditingDay = editing?.day === day;
          const suggestion = suggestNextRange(ranges);
          const checkboxId = `day-${day}`;

          return (
            <li
              key={day}
              className={cn(
                "flex flex-wrap items-start gap-x-3 gap-y-2.5 py-3 sm:flex-nowrap sm:gap-4",
                !enabled && "items-center",
              )}
            >
              <div
                className={cn(
                  "flex flex-1 items-center gap-3 sm:w-[136px] sm:flex-none sm:shrink-0 sm:gap-4",
                  enabled && "min-h-[33px]",
                )}
              >
                <Checkbox
                  id={checkboxId}
                  checked={enabled}
                  onCheckedChange={(v) => toggleDay(day, v === true)}
                  aria-label={`Available on ${DAY_LABELS[day]}`}
                />
                <label
                  htmlFor={checkboxId}
                  className={cn(
                    "w-[84px] cursor-pointer text-sm leading-[18.2px] sm:w-[100px]",
                    enabled ? "font-semibold text-ink" : "font-medium text-fg-muted",
                  )}
                >
                  {DAY_LABELS[day]}
                </label>
              </div>

              <div className="order-last flex min-w-0 basis-full flex-wrap items-center gap-2 pl-8 sm:order-none sm:flex-1 sm:basis-auto sm:pl-0">
                {!enabled ? (
                  <span className="text-[13px] leading-[16.9px] text-fg-muted">Unavailable</span>
                ) : (
                  <>
                    {ranges.map((range, index) =>
                      isEditingDay && editing.index === index ? (
                        <div key={`${range.start}-${range.end}`} className="basis-full">
                          <RangeEditor
                            dayLabel={DAY_LABELS[day]}
                            initial={range}
                            others={ranges.filter((_, i) => i !== index)}
                            onSave={(r) => saveRange(day, index, r)}
                            onCancel={() => setEditing(null)}
                            onRemove={() => removeRange(day, index)}
                          />
                        </div>
                      ) : (
                        <button
                          key={`${range.start}-${range.end}`}
                          type="button"
                          onClick={() => setEditing({ day, index })}
                          aria-label={`${DAY_LABELS[day]} ${formatRange(range)} — edit`}
                          className="h-[33px] rounded-md border border-[#d8d5cf] bg-surface px-3 text-[13px] leading-[16.9px] font-medium whitespace-nowrap text-ink transition-colors hover:border-fg-muted hover:bg-surface-sunken"
                        >
                          {formatRange(range)}
                        </button>
                      ),
                    )}

                    {isEditingDay && editing.index === "new" && suggestion ? (
                      <div className="basis-full">
                        <RangeEditor
                          dayLabel={DAY_LABELS[day]}
                          initial={suggestion}
                          others={ranges}
                          onSave={(r) => saveRange(day, "new", r)}
                          onCancel={() => setEditing(null)}
                        />
                      </div>
                    ) : (
                      suggestion && (
                        <button
                          type="button"
                          onClick={() => setEditing({ day, index: "new" })}
                          aria-label={`Add hours on ${DAY_LABELS[day]}`}
                          className="flex size-[30px] items-center justify-center rounded-md border border-border text-fg transition-colors hover:border-fg-muted hover:bg-surface-sunken"
                        >
                          <PlusIcon className="size-3.5" weight="bold" />
                        </button>
                      )
                    )}
                  </>
                )}
              </div>

              <CopyHoursPopover
                source={day}
                weekly={weekly}
                onCopy={(targets) => onChange(copyHours(weekly, day, targets))}
              >
                <button
                  type="button"
                  disabled={!enabled}
                  aria-label={`Copy ${DAY_LABELS[day]}’s hours to other days`}
                  className={cn(
                    "shrink-0 rounded-sm px-1 text-xs leading-[33px] font-medium text-fg-muted transition-colors",
                    "hover:text-ink disabled:cursor-not-allowed disabled:hover:text-fg-muted data-[state=open]:font-semibold data-[state=open]:text-ink",
                    !enabled && "leading-[16px]",
                  )}
                >
                  Copy
                </button>
              </CopyHoursPopover>
            </li>
          );
        })}
      </ul>

      <p className="flex gap-2.5 rounded-lg bg-surface-sunken px-3.5 py-3 text-xs leading-[18px] text-fg">
        <ShieldIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your
        approval, and unanswered requests expire after 48h or 2h before the call.
      </p>
    </section>
  );
}
