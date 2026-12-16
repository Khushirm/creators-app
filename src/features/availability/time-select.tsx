"use client";

import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { Select } from "radix-ui";

import { cn } from "@/lib/cn";

import { formatTime } from "./time";

interface TimeSelectProps {
  value: number;
  options: number[];
  /** Options that fall inside the day's other hours ("In use"). */
  isInUse: (minute: number) => boolean;
  onChange: (minute: number) => void;
  label: string;
  invalid?: boolean;
  autoFocus?: boolean;
}

/** C25 time dropdown — white 34px select; list greys out times already in the day's hours. */
export function TimeSelect({ value, options, isInUse, onChange, label, invalid, autoFocus }: TimeSelectProps) {
  return (
    <Select.Root value={String(value)} onValueChange={(v) => onChange(Number(v))}>
      <Select.Trigger
        aria-label={label}
        autoFocus={autoFocus}
        className={cn(
          "flex h-[34px] min-w-[92px] items-center justify-between gap-1.5 rounded-md border bg-surface px-2.5 text-[13px] leading-[16.9px] font-medium text-ink outline-none",
          "focus-visible:border-[1.5px] focus-visible:border-ink focus-visible:px-[9.5px] data-[state=open]:border-[1.5px] data-[state=open]:border-ink data-[state=open]:px-[9.5px]",
          invalid ? "border-danger" : "border-border-warm",
        )}
      >
        <Select.Value />
        <Select.Icon>
          <CaretDownIcon className="size-[11px] text-fg-secondary" aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="z-[70] w-[188px] overflow-hidden rounded-lg border border-border-warm bg-surface shadow-popover data-[state=open]:animate-pop-in"
        >
          <Select.Viewport className="max-h-[220px] p-1.5">
            {options.map((m) => {
              const inUse = isInUse(m) && m !== value;
              return (
                <Select.Item
                  key={m}
                  value={String(m)}
                  disabled={inUse}
                  className={cn(
                    "flex h-[33px] cursor-pointer items-center justify-between rounded-md px-3 text-[13px] leading-[16.9px] text-ink outline-none select-none",
                    "data-[highlighted]:bg-surface-sunken data-[state=checked]:bg-surface-sunken data-[state=checked]:font-medium",
                    "data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-disabled",
                  )}
                >
                  <Select.ItemText>{formatTime(m)}</Select.ItemText>
                  {inUse ? (
                    <span className="text-[10px] text-fg-muted">In use</span>
                  ) : (
                    <Select.ItemIndicator>
                      <CheckIcon className="size-3" aria-hidden="true" />
                    </Select.ItemIndicator>
                  )}
                </Select.Item>
              );
            })}
          </Select.Viewport>
          <p className="border-t border-border px-2 py-1.5 text-[11px] leading-[14px] text-fg-muted">
            Times already in your hours are greyed out.
          </p>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
