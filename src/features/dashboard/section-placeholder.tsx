import Link from "next/link";

import { Button } from "@/components/ui/button";

import { SkeletonGrid } from "./home-placeholder";

/** Navigation targets outside the assignment's scope (login + bookings flows). */
export function SectionPlaceholder({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-12 sm:px-10 sm:pt-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl leading-[31.2px] font-semibold text-ink">{title}</h1>
          <p className="text-sm leading-[18.2px] text-fg-secondary">
            This section isn’t part of this prototype yet — Bookings is fully built.
          </p>
        </div>
        <Button asChild variant="secondary" size="md">
          <Link href="/bookings">Go to Bookings</Link>
        </Button>
      </header>
      <SkeletonGrid />
    </div>
  );
}
