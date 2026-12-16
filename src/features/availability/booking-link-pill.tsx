"use client";

import { ArrowUpRightIcon, GlobeIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

import { toast } from "@/components/ui/toast";

/** C5 "Floating booking link" — bottom-right pill to copy or open the public booking page. */
export function BookingLinkPill({ username }: { username: string }) {
  const display = `creators.app/${username}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${display}`);
      toast.neutral("Booking link copied");
    } catch {
      toast.error("Couldn’t copy — select the link and copy it manually");
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-20 flex max-w-[calc(100vw-32px)] items-center gap-2.5 rounded-full border border-border bg-surface py-2 pr-2 pl-4 shadow-[0_8px_24px_0_rgb(0_0_0/0.14)] sm:right-8 sm:bottom-6">
      <GlobeIcon className="size-4 shrink-0 text-fg" aria-hidden="true" />
      <div className="flex min-w-0 flex-col">
        <span className="text-[11px] leading-[14.3px] font-medium text-fg-secondary">Your booking page</span>
        <span className="truncate text-[13px] leading-[16.9px] font-semibold text-ink">{display}</span>
      </div>
      <button
        type="button"
        onClick={copy}
        className="h-[35px] shrink-0 rounded-full border border-border bg-surface px-3.5 text-[13px] font-semibold text-ink transition-colors hover:bg-surface-sunken"
      >
        Copy
      </button>
      <Link
        href={`/site/${username}`}
        target="_blank"
        rel="noopener"
        className="flex h-[33px] shrink-0 items-center gap-2 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-ink-hover"
      >
        <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
        Open
        <span className="sr-only">(opens in a new tab)</span>
      </Link>
    </div>
  );
}
