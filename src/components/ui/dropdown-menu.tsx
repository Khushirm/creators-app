"use client";

import { DropdownMenu as RadixMenu } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export const DropdownMenu = RadixMenu.Root;
export const DropdownMenuTrigger = RadixMenu.Trigger;

/** Menu surface (design: "Menu / More" — pad 6, r12, 1px border, popover shadow). */
export function DropdownMenuContent({
  className,
  sideOffset = 6,
  align = "end",
  ...props
}: ComponentProps<typeof RadixMenu.Content>) {
  return (
    <RadixMenu.Portal>
      <RadixMenu.Content
        sideOffset={sideOffset}
        align={align}
        className={cn(
          "z-50 flex min-w-[200px] flex-col gap-0.5 rounded-xl border border-border bg-surface p-1.5 shadow-popover outline-none",
          "data-[state=closed]:animate-fade-out data-[state=open]:animate-pop-in",
          className,
        )}
        {...props}
      />
    </RadixMenu.Portal>
  );
}

export function DropdownMenuItem({
  className,
  tone = "default",
  ...props
}: ComponentProps<typeof RadixMenu.Item> & { tone?: "default" | "danger" }) {
  return (
    <RadixMenu.Item
      className={cn(
        "flex h-[35px] cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-[13px] leading-[16.9px] font-medium outline-none select-none",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        tone === "danger"
          ? "text-danger-button data-[highlighted]:bg-[#fff1f1]"
          : "text-fg data-[highlighted]:bg-surface-sunken",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <RadixMenu.Separator className={cn("my-1 h-px bg-border", className)} />;
}

export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof RadixMenu.Label>) {
  return (
    <RadixMenu.Label
      className={cn("px-2.5 pt-1.5 pb-1 text-[11px] font-semibold text-fg-muted", className)}
      {...props}
    />
  );
}
