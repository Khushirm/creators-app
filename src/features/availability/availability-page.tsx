"use client";

import { ArrowLeftIcon, GlobeIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { bookingsApi } from "@/lib/mock/api";
import { useAuthStore } from "@/stores/auth-store";
import { useBookingsStore } from "@/stores/bookings-store";
import { useNow } from "@/stores/demo-clock";

import { BookingLinkPill } from "./booking-link-pill";
import { availabilityEqual, rulesEqual, TIMEZONES, unavailableEqual, weeklyEqual, type Availability } from "./model";
import { OptionSelect } from "./option-select";
import { BarterCard, BookingRulesCard } from "./side-cards";
import { UnavailableDaysCard } from "./unavailable-days";
import { useUnsavedChangesGuard } from "./use-unsaved-changes-guard";
import { WeeklyHoursCard } from "./weekly-hours-card";

/** Demo creator's Instagram follower count — drives barter eligibility. */
const DEMO_FOLLOWERS = 8_400;

function describeChanges(draft: Availability, saved: Availability): string {
  const parts = [
    !weeklyEqual(draft.weekly, saved.weekly) && "weekly hours",
    !unavailableEqual(draft.unavailable, saved.unavailable) && "unavailable days",
    !rulesEqual(draft.rules, saved.rules) && "booking rules",
    draft.timezone !== saved.timezone && "time zone",
  ].filter((p): p is string => Boolean(p));
  if (parts.length === 0) return "your availability";
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
  return `your ${list}`;
}

/** C5 — Availability: weekly hours, unavailable days and booking rules, saved together. */
export function AvailabilityPage() {
  const router = useRouter();
  const now = useNow(60_000);
  const username = useAuthStore((s) => s.profile?.username ?? "");
  const saved = useBookingsStore((s) => s.availability);
  const setupComplete = useBookingsStore((s) => s.setupComplete);
  const upcoming = useBookingsStore((s) => s.upcoming);
  const commit = useBookingsStore((s) => s.saveAvailability);

  const [draft, setDraft] = useState<Availability>(saved);
  const [saving, setSaving] = useState(false);

  const changed = !availabilityEqual(draft, saved);
  // First-time setup can confirm the suggested schedule as-is.
  const canSave = (changed || !setupComplete) && !saving;
  const { pendingHref, clearPending } = useUnsavedChangesGuard(changed && !saving);

  const save = async (): Promise<boolean> => {
    setSaving(true);
    try {
      const result = await bookingsApi.saveAvailability(draft);
      const firstTime = !setupComplete;
      commit(result);
      toast.success(
        "Availability saved · Your booked calls stay as they are",
        firstTime ? { action: { label: "View bookings", onClick: () => router.push("/bookings") } } : undefined,
      );
      return true;
    } catch {
      toast.error("Couldn’t save your availability. Check your connection and try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const leave = (href: string) => {
    clearPending();
    router.push(href);
  };

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-32 sm:px-6 lg:px-10 lg:pt-7">
      <Link
        href="/bookings"
        className="flex w-fit items-center gap-1.5 rounded-sm text-[13px] leading-[16.9px] font-medium text-fg-secondary transition-colors hover:text-ink"
      >
        <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
        Bookings
      </Link>

      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 basis-[320px] flex-col gap-1.5">
          <h1 className="text-2xl leading-[31.2px] font-semibold text-ink">Availability</h1>
          <p className="text-sm leading-[18.2px] text-fg-secondary">
            Set when people can book you, and what your calls cost.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <OptionSelect
            appearance="outline"
            label="Time zone"
            icon={<GlobeIcon className="size-3.5" aria-hidden="true" />}
            value={draft.timezone}
            options={TIMEZONES}
            onChange={(timezone) => setDraft((d) => ({ ...d, timezone }))}
          />
          <Button
            size="md"
            onClick={save}
            disabled={!canSave}
            aria-busy={saving || undefined}
            className={cn(
              saving
                ? "disabled:cursor-progress disabled:bg-fg disabled:text-white"
                : "disabled:bg-[#eceae7] disabled:text-[#a09fa8]",
            )}
          >
            {saving ? "Saving…" : "Save availability"}
          </Button>
        </div>
      </header>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <WeeklyHoursCard weekly={draft.weekly} onChange={(weekly) => setDraft((d) => ({ ...d, weekly }))} />
        </div>
        <div className="flex flex-col gap-4 xl:w-[360px] xl:shrink-0">
          <UnavailableDaysCard
            blocks={draft.unavailable}
            upcoming={upcoming}
            today={now}
            onChange={(unavailable) => setDraft((d) => ({ ...d, unavailable }))}
          />
          <BookingRulesCard rules={draft.rules} onChange={(rules) => setDraft((d) => ({ ...d, rules }))} />
          <BarterCard followers={DEMO_FOLLOWERS} />
        </div>
      </div>

      {username && <BookingLinkPill username={username} />}

      {/* C41 — Unsaved changes */}
      <Dialog open={pendingHref !== null} onOpenChange={(open) => !open && clearPending()}>
        <DialogContent width={440} hideClose className="flex flex-col gap-3.5 p-6 sm:p-6">
          <DialogTitle className="text-lg leading-[23.4px]">Save changes to availability?</DialogTitle>
          <DialogDescription className="text-sm leading-[21px]">
            You changed {describeChanges(draft, saved)}. If you leave now, these changes won’t be saved.
          </DialogDescription>
          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              size="md"
              className="flex-1"
              disabled={saving}
              onClick={() => pendingHref && leave(pendingHref)}
            >
              Discard
            </Button>
            <Button
              size="md"
              className="flex-1"
              loading={saving}
              onClick={async () => {
                const href = pendingHref;
                if ((await save()) && href) leave(href);
              }}
            >
              Save and leave
            </Button>
          </div>
          <button
            type="button"
            onClick={clearPending}
            className="mx-auto rounded-sm text-[13px] leading-[16.9px] font-semibold text-fg transition-colors hover:text-ink"
          >
            Keep editing
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
