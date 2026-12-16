"use client";

import { CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { Checkbox as RadixCheckbox } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** 20px checkbox (design: checked = #18171D fill r5; unchecked = white with 1.5px #D8D5CF border). */
export function Checkbox({ className, ...props }: ComponentProps<typeof RadixCheckbox.Root>) {
  return (
    <RadixCheckbox.Root
      className={cn(
        "peer flex size-5 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] border-[#d8d5cf] bg-surface transition-colors duration-150",
        "hover:border-fg-muted data-[state=checked]:border-ink data-[state=checked]:bg-ink",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-sunken disabled:data-[state=checked]:border-[#d8d5cf] disabled:data-[state=checked]:bg-[#d8d5cf]",
        className,
      )}
      {...props}
    >
      <RadixCheckbox.Indicator className="flex animate-fade-in items-center justify-center text-white">
        <CheckIcon weight="bold" className="size-3" />
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  );
}
