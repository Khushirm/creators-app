"use client";

import { RECOMMENDED_RULES, RULE_OPTIONS, rulesEqual, type BookingRules } from "./model";
import { OptionSelect } from "./option-select";

const RULE_ROWS = [
  { key: "bufferMinutes", label: "Break between calls" },
  { key: "noticeHours", label: "Notice before a booking" },
  { key: "horizonDays", label: "Book up to" },
] as const;

/** C5 "Card / Booking rules". */
export function BookingRulesCard({
  rules,
  onChange,
}: {
  rules: BookingRules;
  onChange: (rules: BookingRules) => void;
}) {
  const isRecommended = rulesEqual(rules, RECOMMENDED_RULES);

  return (
    <section aria-labelledby="rules-title" className="flex flex-col gap-3.5 rounded-2xl border border-border p-5">
      <h2 id="rules-title" className="text-[15px] leading-[19.5px] font-semibold text-ink">
        Booking rules
      </h2>
      <p className="text-xs leading-[15.6px] text-fg-secondary">
        {isRecommended ? "Recommended settings — most creators keep these." : "Custom settings."}
      </p>
      {RULE_ROWS.map(({ key, label }) => (
        <div key={key} className="flex items-center justify-between gap-2.5">
          <span className="text-[13px] leading-[16.9px] font-medium text-fg">{label}</span>
          <OptionSelect
            label={label}
            value={rules[key]}
            options={RULE_OPTIONS[key]}
            onChange={(v) => onChange({ ...rules, [key]: v })}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange(RECOMMENDED_RULES)}
        className="mt-0.5 self-start rounded-sm text-xs leading-[15.6px] font-semibold text-fg transition-colors hover:text-ink hover:underline"
      >
        Reset to recommended
      </button>
    </section>
  );
}

/** C5 "Card / Barter collaborations" — read-only eligibility, driven by follower count. */
export function BarterCard({ followers }: { followers: number }) {
  const eligible = followers < 10_000;
  return (
    <section aria-labelledby="barter-title" className="flex flex-col gap-2.5 rounded-2xl border border-border p-5">
      <h2 id="barter-title" className="text-[15px] leading-[19.5px] font-semibold text-ink">
        Barter collaborations
      </h2>
      <p className="text-xs leading-[15.6px] text-fg-secondary">
        Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower
        count.
      </p>
      <p className="flex items-start gap-2 text-[13px] leading-[16.9px] font-semibold text-ink">
        <span
          className={
            eligible
              ? "mt-[5px] size-2 shrink-0 rounded-full bg-ink"
              : "mt-[5px] size-2 shrink-0 rounded-full bg-fg-muted"
          }
          aria-hidden="true"
        />
        {eligible
          ? "Available to you — under 10,000 Instagram followers"
          : "Not available — you have 10,000+ Instagram followers"}
      </p>
      <p className="text-xs leading-4 text-fg-secondary">
        AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.
      </p>
    </section>
  );
}
