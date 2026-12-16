"use client";

import {
  ArrowCounterClockwiseIcon,
  CaretDownIcon,
  CaretRightIcon,
  CaretUpIcon,
  GlobeIcon,
  SignOutIcon,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { formatIndianMobile } from "@/lib/validation";
import { useAuthStore } from "@/stores/auth-store";
import { useBookingsStore } from "@/stores/bookings-store";

import { NAV_GROUPS } from "./nav";

export function initials(first?: string, last?: string): string {
  return `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "C";
}

/** Dark initials avatar used in the sidebar (design: "Avatars" — #2B2B2B, Manrope 600 12). */
function InitialsAvatar({ label, src }: { label: string; src?: string }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#2b2b2b] font-manrope text-xs leading-[16.4px] font-semibold tracking-[0.01em] text-white">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- local data URL avatar
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        label
      )}
    </span>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const session = useAuthStore((s) => s.session);
  const signOut = useAuthStore((s) => s.signOut);
  const resetDemo = useBookingsStore((s) => s.resetDemo);

  const name = profile ? `${profile.firstName} ${profile.lastName}`.trim() : "Creator";
  const abbr = initials(profile?.firstName, profile?.lastName);
  const identifier = session?.method === "phone" ? formatIndianMobile(session.identifier) : (session?.identifier ?? "");

  return (
    <div className="flex h-full flex-col gap-5 px-5 py-6">
      <Link href="/home" onClick={onNavigate} className="flex w-fit items-center gap-2 rounded-md">
        <span className="size-6 rounded-sm bg-ink" aria-hidden="true" />
        <span className="text-base leading-6 font-semibold text-fg">Creators.app</span>
      </Link>

      <div className="flex flex-col gap-2">
        <p className="pt-1 pb-1.5 text-xs leading-4 text-fg-tertiary">YOUR WEBSITE</p>
        <Link
          href="/onboarding/website"
          onClick={onNavigate}
          className="flex h-14 items-center gap-2.5 rounded-xl border border-border bg-surface pr-3 pl-3 transition-colors hover:border-[#d5d2da] hover:bg-[#fdfdfe]"
        >
          <InitialsAvatar label={abbr} />
          <span className="min-w-0 flex-1 truncate font-manrope text-[13px] leading-[17.8px] font-medium text-fg">
            creators.app/{profile?.username ?? "username"}
          </span>
          <CaretRightIcon className="size-4 shrink-0 text-fg" aria-hidden="true" />
          <span className="sr-only">Customize your website</span>
        </Link>
      </div>

      <nav aria-label="Main" className="flex flex-col gap-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            <p className="pt-1 pb-1.5 pl-2.5 text-xs leading-4 text-fg-tertiary uppercase">{group.label}</p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map(({ href, label, icon: Icon, badge }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-[42px] items-center justify-between gap-2.5 rounded-md border px-2.5 text-base leading-6 text-fg transition-colors",
                        active ? "border-border bg-surface" : "border-transparent hover:bg-[#eceef3]",
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                        {label}
                      </span>
                      {badge ? (
                        <span
                          className="flex size-[18px] items-center justify-center rounded-full bg-danger-badge text-xs leading-4 text-white"
                          aria-label={`${badge} new`}
                        >
                          {badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <DropdownMenu>
        <DropdownMenuTrigger className="mt-auto flex h-[63px] w-full items-center gap-3 rounded-xl border border-border bg-surface px-2.5 text-left transition-colors hover:border-[#d5d2da] data-[state=open]:border-[#d5d2da]">
          <InitialsAvatar label={abbr} src={profile?.avatar || undefined} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-manrope text-sm leading-6 font-semibold text-fg">{name}</span>
            <span className="truncate font-manrope text-[11px] leading-4 text-fg-tertiary">{identifier}</span>
          </span>
          <span className="flex flex-col text-fg" aria-hidden="true">
            <CaretUpIcon className="size-4" />
            <CaretDownIcon className="-mt-px size-4" />
          </span>
          <span className="sr-only">Account menu</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className="w-[224px]">
          <DropdownMenuLabel>Signed in as {identifier}</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => router.push("/onboarding/website")}>
            <GlobeIcon className="size-4" aria-hidden="true" /> Customize website
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              resetDemo();
              toast.neutral("Demo data reset · requests and calls are back");
            }}
          >
            <ArrowCounterClockwiseIcon className="size-4" aria-hidden="true" /> Reset demo data
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            tone="danger"
            onSelect={() => {
              signOut();
              resetDemo();
              router.replace("/auth");
            }}
          >
            <SignOutIcon className="size-4" aria-hidden="true" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
