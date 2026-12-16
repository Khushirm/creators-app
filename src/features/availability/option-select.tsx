"use client";

import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { Select } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface OptionSelectProps<T extends string | number> {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
  /** "soft" = filled rule select (C5 Booking rules); "outline" = bordered header button (timezone). */
  appearance?: "soft" | "outline";
  icon?: ReactNode;
}

export function OptionSelect<T extends string | number>({
  value,
  options,
  onChange,
  label,
  appearance = "soft",
  icon,
}: OptionSelectProps<T>) {
  const byKey = new Map(options.map((o) => [String(o.value), o.value]));

  return (
    <Select.Root value={String(value)} onValueChange={(v) => onChange(byKey.get(v) as T)}>
      <Select.Trigger
        aria-label={label}
        className={cn(
          "flex shrink-0 items-center gap-1.5 text-[13px] leading-[16.9px] font-medium whitespace-nowrap transition-colors outline-none",
          "focus-visible:ring-2 focus-visible:ring-ink/20",
          appearance === "soft"
            ? "h-[31px] rounded-md bg-surface-sunken px-2.5 text-ink hover:bg-[#eceef3] data-[state=open]:bg-[#eceef3]"
            : "h-[39px] gap-2 rounded-lg border border-border bg-surface px-3.5 text-fg hover:bg-surface-sunken data-[state=open]:bg-surface-sunken",
        )}
      >
        {icon}
        <Select.Value />
        <Select.Icon>
          <CaretDownIcon className={appearance === "soft" ? "size-[11px]" : "size-3"} aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          align="end"
          sideOffset={6}
          className="z-[70] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-border-warm bg-surface shadow-popover data-[state=open]:animate-pop-in"
        >
          <Select.Viewport className="p-1.5">
            {options.map((o) => (
              <Select.Item
                key={String(o.value)}
                value={String(o.value)}
                className="flex h-[33px] cursor-pointer items-center justify-between gap-6 rounded-md px-3 text-[13px] leading-[16.9px] text-ink outline-none select-none data-[highlighted]:bg-surface-sunken data-[state=checked]:font-medium"
              >
                <Select.ItemText>{o.label}</Select.ItemText>
                <Select.ItemIndicator>
                  <CheckIcon className="size-3" aria-hidden="true" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
