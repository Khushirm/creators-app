import { BroadcastIcon, TrendUpIcon } from "@phosphor-icons/react/dist/ssr";

const STATS = [
  { label: "Total live streams", value: "1,000", delta: 12 },
  { label: "Total video calls", value: "1,000", delta: 12 },
  { label: "Total audio calls", value: "1,000", delta: 12 },
  { label: "Total bookings", value: "1,000", delta: 12 },
];

/** Stat row from C1 (255×134 cards, #EDEDED border, r7, inner #F5F5F5 panel). */
export function StatCards() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
      {STATS.map((s) => (
        <li
          key={s.label}
          className="flex flex-col gap-5 rounded-[7px] border border-border-stat bg-surface px-2.5 pt-2.5 pb-6"
        >
          <div className="flex gap-[5px] rounded-xs bg-surface-stat p-1.5">
            <span className="flex size-[19px] shrink-0 items-center justify-center rounded-xs bg-stat-icon-bg p-0.5">
              <BroadcastIcon className="size-[15px] text-stat-icon" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-[3px]">
              <span className="text-[15px] leading-[21px] text-[#757575]">{s.label}</span>
              <span className="text-lg leading-[25.2px] font-semibold text-black">{s.value}</span>
            </div>
          </div>
          <p className="flex items-center gap-1 text-base leading-[22.4px] text-success">
            <TrendUpIcon className="size-[17px] shrink-0" aria-hidden="true" />
            <span>
              +{s.delta} <span className="text-[#757575]">from last week</span>
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}
