"use client";

import { useAuthStore } from "@/stores/auth-store";
import { useNow } from "@/stores/demo-clock";

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** C51 — "Main (placeholder dashboard)": Home is out of scope, so it shows the design's skeleton. */
export function HomePlaceholder() {
  const firstName = useAuthStore((s) => s.profile?.firstName ?? "");
  const now = useNow(60_000);

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-12 sm:px-10 sm:pt-8">
      <header className="flex flex-col gap-6">
        <h1 className="text-2xl leading-[31.2px] font-semibold text-ink">
          {greeting(now.getHours())}
          {firstName && `, ${firstName}`}
        </h1>
        <p className="text-sm leading-[18.2px] text-fg-secondary">Here’s what’s happening with your page today.</p>
      </header>
      <SkeletonGrid />
    </div>
  );
}

export function SkeletonGrid() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex h-[110px] flex-col gap-2.5 rounded-2xl border border-border p-5">
            <span className="h-2.5 w-[90px] rounded-[5px] bg-[#d8d5cf]" />
            <span className="h-[22px] w-[60px] rounded-sm bg-border" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="flex h-[380px] flex-col gap-3 rounded-2xl border border-border p-5">
            {Array.from({ length: 6 }, (_, j) => (
              <span
                key={j}
                className={
                  j === 0
                    ? "h-2.5 w-[320px] max-w-full rounded-[5px] bg-[#d8d5cf]"
                    : `h-2.5 ${j % 2 ? "w-[220px]" : "w-[320px]"} max-w-full rounded-[5px] bg-border`
                }
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
