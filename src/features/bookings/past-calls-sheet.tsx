"use client";

import { XIcon } from "@phosphor-icons/react/dist/ssr";
import { Dialog as RadixDialog } from "radix-ui";

import { Dialog, SheetContent } from "@/components/ui/dialog";

import { callTypeLabel, formatPrice } from "./format";
import type { CallType } from "./model";
import { CallTypeIcon, Chip } from "./ui";

const PAST: {
  id: string;
  name: string;
  date: string;
  type: CallType;
  minutes: number;
  price: number;
  status: string;
}[] = [
  {
    id: "p1",
    name: "Riya Kapoor",
    date: "Sat, Oct 3 · 5:00 PM",
    type: "video",
    minutes: 30,
    price: 1500,
    status: "Completed",
  },
  {
    id: "p2",
    name: "Arjun Nair",
    date: "Thu, Oct 1 · 11:30 AM",
    type: "voice",
    minutes: 15,
    price: 800,
    status: "Completed",
  },
  {
    id: "p3",
    name: "Mamaearth",
    date: "Tue, Sep 29 · 3:00 PM",
    type: "video",
    minutes: 30,
    price: 0,
    status: "Brand call",
  },
  {
    id: "p4",
    name: "Sana Q.",
    date: "Mon, Sep 28 · 6:00 PM",
    type: "video",
    minutes: 30,
    price: 1500,
    status: "No-show · refunded",
  },
];

/** "Past calls ›" — a read-only history panel. */
export function PastCallsSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent aria-describedby={undefined}>
        <div className="flex items-center justify-between border-b border-border px-7 py-6">
          <RadixDialog.Title className="text-[19px] leading-[24.7px] font-semibold text-ink">
            Past calls
          </RadixDialog.Title>
          <RadixDialog.Close
            className="flex size-8 items-center justify-center rounded-md text-fg-secondary hover:bg-surface-sunken hover:text-ink"
            aria-label="Close"
          >
            <XIcon className="size-4" />
          </RadixDialog.Close>
        </div>
        <ul className="flex-1 overflow-y-auto px-7">
          {PAST.map((c) => (
            <li key={c.id} className="flex items-center gap-3 border-b border-border py-4 last:border-0">
              <span className="flex size-9 items-center justify-center rounded-full bg-surface-sunken text-sm font-semibold text-fg">
                {c.name[0]}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-sm font-semibold text-ink">{c.name}</p>
                <p className="flex items-center gap-1.5 text-[13px] text-fg-secondary">
                  <CallTypeIcon type={c.type} className="size-[13px]" />
                  {c.date} · {callTypeLabel(c.type)} · {c.minutes} min
                  {c.price > 0 && ` · ${formatPrice(c.price)}`}
                </p>
              </div>
              <Chip tone="muted">{c.status}</Chip>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Dialog>
  );
}
