import { PhoneIcon, VideoCameraIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import type { CallType, Person } from "./model";

/** Pill chip (design: "Chip" — pad 4/10, r999, Geist 500 11). */
export function Chip({
  children,
  tone = "plain",
  icon,
  className,
}: {
  children: ReactNode;
  tone?: "plain" | "muted" | "warning" | "dark";
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11px] leading-[14.3px] font-medium whitespace-nowrap",
        tone === "plain" && "bg-surface text-fg",
        tone === "muted" && "bg-surface-sunken text-fg",
        tone === "warning" && "bg-warning-bg text-warning",
        tone === "dark" && "bg-ink-soft text-fg-on-dark",
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export function CallTypeIcon({ type, className }: { type: CallType; className?: string }) {
  const Icon = type === "video" ? VideoCameraIcon : PhoneIcon;
  return <Icon className={cn("shrink-0", className)} aria-hidden="true" />;
}

/** Person avatar: photo when available, otherwise the first initial on a soft surface. */
export function PersonAvatar({
  person,
  size = 24,
  tone = "light",
  className,
}: {
  person: Person;
  size?: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
        tone === "light" ? "bg-surface-sunken text-fg" : "bg-ink-soft text-white",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      aria-hidden="true"
    >
      {person.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- small static avatar
        <img src={person.avatar} alt="" className="size-full object-cover" />
      ) : (
        person.name[0]
      )}
    </span>
  );
}

/** "NEEDS YOUR RESPONSE  2" style section heading. */
export function SectionHead({
  id,
  title,
  count,
  aside,
}: {
  id?: string;
  title: string;
  count?: number;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <h2 id={id} className="text-[11px] leading-[14.3px] font-semibold tracking-[0.055em] text-fg-secondary uppercase">
        {title}
      </h2>
      {count !== undefined && (
        <span className="flex h-[18px] min-w-[22px] items-center justify-center rounded-full bg-surface-sunken px-[7px] text-[11px] leading-[14.3px] font-semibold text-ink">
          {count}
        </span>
      )}
      {aside && <div className="ml-auto text-xs leading-[15.6px] text-fg-muted">{aside}</div>}
    </div>
  );
}
