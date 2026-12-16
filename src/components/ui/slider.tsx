"use client";

import { Slider as RadixSlider } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** Zoom slider (design: 4px #E2E0E6 track, 18px white thumb with 1.5px ink border). */
export function Slider({ className, "aria-label": ariaLabel, ...props }: ComponentProps<typeof RadixSlider.Root>) {
  return (
    <RadixSlider.Root
      className={cn("relative flex h-5 w-full touch-none items-center select-none", className)}
      {...props}
    >
      <RadixSlider.Track className="relative h-1 grow overflow-hidden rounded-full bg-border">
        <RadixSlider.Range className="absolute h-full bg-fg-tertiary/40" />
      </RadixSlider.Track>
      <RadixSlider.Thumb
        aria-label={ariaLabel}
        className="block size-[18px] rounded-full border-[1.5px] border-fg-input bg-white shadow-thumb transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      />
    </RadixSlider.Root>
  );
}
