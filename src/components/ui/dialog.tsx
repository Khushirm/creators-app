"use client";

import { XIcon } from "@phosphor-icons/react/dist/ssr";
import { Dialog as RadixDialog } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

interface DialogContentProps extends ComponentProps<typeof RadixDialog.Content> {
  /** Modal width in px (design: 560 for forms, 440 for confirmations). */
  width?: number;
  /** Scrim opacity variant — modals use 45%, the profile crop step uses a light white wash. */
  scrim?: "dark" | "light";
  hideClose?: boolean;
}

/** Centered modal (design: "Modal / …" — r18, pad 28, shadow 0 8 24 rgba(0,0,0,.2), scrim #18171D @ 45%). */
export function DialogContent({
  width = 560,
  scrim = "dark",
  hideClose = false,
  className,
  children,
  style,
  ...props
}: DialogContentProps) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay
        className={cn(
          "fixed inset-0 z-50 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in",
          scrim === "dark" ? "bg-ink/45" : "bg-white/20",
        )}
      />
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
        <RadixDialog.Content
          style={{ maxWidth: width, ...style }}
          className={cn(
            "pointer-events-auto relative my-auto w-full rounded-[18px] bg-surface p-6 shadow-[0_8px_24px_0_rgb(0_0_0/0.2)] outline-none sm:p-7",
            "data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in",
            className,
          )}
          {...props}
        >
          {children}
          {!hideClose && (
            <RadixDialog.Close
              className="absolute top-6 right-6 flex size-8 items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-sunken sm:top-7 sm:right-7"
              aria-label="Close"
            >
              <XIcon className="size-[18px]" />
            </RadixDialog.Close>
          )}
        </RadixDialog.Content>
      </div>
    </RadixDialog.Portal>
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof RadixDialog.Title>) {
  return <RadixDialog.Title className={cn("text-xl leading-[26px] font-semibold text-ink", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof RadixDialog.Description>) {
  return <RadixDialog.Description className={cn("text-sm leading-[18.2px] text-fg-secondary", className)} {...props} />;
}

interface SheetContentProps extends ComponentProps<typeof RadixDialog.Content> {
  children: ReactNode;
}

/** Right side panel (design: "Panel / Fan request details" — 500px, r[16,0,0,16], scrim @ 22%). */
export function SheetContent({ className, children, ...props }: SheetContentProps) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0 z-50 bg-ink/22 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
      <RadixDialog.Content
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-full max-w-[500px] flex-col bg-surface shadow-drawer outline-none sm:rounded-l-3xl",
          "data-[state=closed]:animate-slide-out-right data-[state=open]:animate-slide-in-right",
          className,
        )}
        {...props}
      >
        {children}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
