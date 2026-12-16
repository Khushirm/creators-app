"use client";

import { Popover } from "radix-ui";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { daysMatching, type Availability } from "./model";
import { DAY_KEYS, DAY_LABELS, DAY_SHORT, formatRanges, type DayKey } from "./time";

interface CopyHoursPopoverProps {
  source: DayKey;
  weekly: Availability["weekly"];
  onCopy: (targets: DayKey[]) => void;
  children: ReactNode;
}

function joinDays(days: DayKey[]): string {
  const names = days.map((d) => DAY_SHORT[d]);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : (names[0] ?? "");
}

/** C26 / C26b — "Popover / Copy hours". Days that already match are disabled ("Same hours"). */
export function CopyHoursPopover({ source, weekly, onCopy, children }: CopyHoursPopoverProps) {
  const [open, setOpen] = useState(false);
  const same = daysMatching(weekly, source);
  const targets = DAY_KEYS.filter((d) => d !== source);
  const [picked, setPicked] = useState<DayKey[]>([]);

  const onOpenChange = (next: boolean) => {
    // Default selection: enabled days that don't already have these hours (as in the design).
    if (next) setPicked(targets.filter((d) => weekly[d].enabled && !same.includes(d)));
    setOpen(next);
  };

  const label =
    picked.length === 0
      ? "Copy"
      : picked.length === 1
        ? `Copy to ${DAY_LABELS[picked[0]]}`
        : `Copy to ${picked.length} days`;

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 flex max-h-[var(--radix-popover-content-available-height)] w-[280px] flex-col gap-2.5 overflow-y-auto rounded-xl border border-border-warm bg-surface p-4 shadow-[0_8px_24px_0_rgb(0_0_0/0.16)] outline-none data-[state=open]:animate-pop-in"
        >
          <div className="flex flex-col gap-2.5">
            <p className="text-sm leading-[18.2px] font-semibold text-ink">Copy {DAY_LABELS[source]}’s hours to</p>
            <p className="text-xs leading-[15.6px] text-fg-secondary">{formatRanges(weekly[source].ranges)}</p>
          </div>
          {same.length > 0 && (
            <p className="rounded-md bg-surface-warm-2 px-2.5 py-2 text-xs leading-4 text-fg">
              {joinDays(same)} already {same.length === 1 ? "has" : "have"} these hours — nothing to copy there.
            </p>
          )}
          <ul className="flex flex-col">
            {targets.map((d) => {
              const disabled = same.includes(d);
              const id = `copy-${source}-${d}`;
              return (
                <li key={d} className="flex items-center gap-2.5 py-1">
                  <Checkbox
                    id={id}
                    className="size-[18px]"
                    disabled={disabled}
                    checked={disabled ? false : picked.includes(d)}
                    onCheckedChange={(v) => setPicked((p) => (v === true ? [...p, d] : p.filter((x) => x !== d)))}
                  />
                  <label
                    htmlFor={id}
                    className={
                      disabled
                        ? "flex-1 text-[13px] leading-[16.9px] font-medium text-fg-muted"
                        : "flex-1 cursor-pointer text-[13px] leading-[16.9px] font-medium text-fg"
                    }
                  >
                    {DAY_LABELS[d]}
                  </label>
                  {disabled ? (
                    <span className="text-[11px] font-medium text-fg-muted">Same hours</span>
                  ) : !weekly[d].enabled ? (
                    <span className="text-[11px] font-medium text-fg-muted">Turns it on</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <p className="text-[11px] leading-[14.3px] text-fg-muted">Replaces the hours on the days you pick.</p>
          <div className="flex justify-end gap-2">
            <Popover.Close asChild>
              <Button variant="secondary" size="sm">
                Cancel
              </Button>
            </Popover.Close>
            <Button
              size="sm"
              disabled={picked.length === 0}
              onClick={() => {
                onCopy(picked);
                setOpen(false);
              }}
            >
              {label}
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
