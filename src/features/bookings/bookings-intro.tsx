import { ArrowUpRightIcon, CalendarIcon, HandshakeIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import { Chip } from "./ui";

/** C0 — "Bookings: First-time intro (Hero + Get started)", shown until hours & prices are saved. */
export function BookingsIntro() {
  return (
    <div className="flex flex-col gap-5 px-4 pt-8 pb-12 sm:px-10 sm:pt-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-[36.4px] font-semibold text-ink">Bookings</h1>
        <p className="text-sm leading-[18.2px] text-fg-secondary">Get booked for 1:1 calls by fans and brands.</p>
      </header>

      <section
        aria-labelledby="intro-title"
        className="relative flex items-center gap-10 overflow-hidden rounded-5xl bg-ink px-6 py-10 sm:px-14 sm:py-[52px]"
      >
        <div className="relative z-10 flex max-w-[582px] flex-col gap-[18px]">
          <p className="text-xs leading-[15.6px] font-semibold tracking-[0.17em] text-[#aaa8b4]">
            BOOKINGS · 1:1 CALLS
          </p>
          <h2
            id="intro-title"
            className="text-[30px] leading-[38px] font-semibold tracking-[-0.01em] text-white sm:text-[38px] sm:leading-[46px]"
          >
            Get paid for your time,
            <br className="hidden sm:block" /> and let brands come to you
          </h2>
          <p className="max-w-[520px] text-base leading-[25px] text-fg-on-dark">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and
            prices — and approve every request.
          </p>
          <div>
            <Link
              href="/bookings/availability"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-[22px] text-[15px] leading-[19.5px] font-semibold text-ink transition-colors hover:bg-[#ececef] focus-visible:outline-white"
            >
              Set up bookings
              <ArrowUpRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="text-[13px] leading-[16.9px] text-[#9695a0]">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        {/* Visual: concentric rings + a mock request */}
        <div
          className="pointer-events-none relative ml-auto hidden h-[300px] w-[360px] shrink-0 lg:block"
          aria-hidden="true"
        >
          <span className="absolute top-1/2 left-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-white/7" />
          <span className="absolute top-1/2 left-1/2 size-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-white/9" />
          <span className="absolute top-1/2 left-1/2 size-[180px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-white/12" />
          <div className="absolute top-[70px] left-[34px] flex w-[265px] rotate-[3deg] flex-col gap-2.5 rounded-2xl bg-white p-4 shadow-[0_8px_24px_0_rgb(0_0_0/0.25)]">
            <div className="flex items-center gap-2">
              <span className="flex size-[25px] items-center justify-center rounded-full bg-surface-sunken text-[9px] font-semibold text-fg">
                P
              </span>
              <div className="flex flex-1 flex-col">
                <span className="text-[13px] leading-[16.9px] font-semibold text-ink">Priya Sharma</span>
                <span className="text-[11px] leading-[14.3px] text-fg-secondary">Video · 30 min · Thu 4:00 PM</span>
              </div>
              <span className="text-[13px] font-semibold text-ink">₹1,500</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <span className="flex h-10 items-center justify-center rounded-lg border border-border text-[13px] font-semibold text-ink">
                Decline
              </span>
              <span className="flex h-10 items-center justify-center rounded-lg bg-ink text-[13px] font-semibold text-white">
                Accept
              </span>
            </div>
          </div>
          <span className="absolute top-[210px] left-[150px] flex h-[26px] items-center gap-1.5 rounded-full bg-white px-2.5 text-[11px] font-semibold text-ink shadow-[0_8px_24px_0_rgb(0_0_0/0.2)]">
            <HandshakeIcon className="size-3" />
            Nike wants a collab call
          </span>
        </div>
      </section>

      <section aria-labelledby="get-started-title" className="overflow-hidden rounded-4xl border border-border">
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-[18px] sm:px-7">
          <h2
            id="get-started-title"
            className="text-xs leading-[15.6px] font-semibold tracking-[0.13em] text-fg-secondary uppercase"
          >
            Get started · 2 steps
          </h2>
          <div className="ml-auto flex items-center gap-2.5">
            <span className="flex gap-1" aria-hidden="true">
              <span className="h-1 w-7 rounded-full bg-border" />
              <span className="h-1 w-7 rounded-full bg-border" />
            </span>
            <span className="text-xs leading-[15.6px] font-medium text-fg-secondary">0 of 2 done</span>
          </div>
        </div>
        <ol className="grid md:grid-cols-2">
          <li className="flex flex-col gap-2.5 border-border px-5 pt-6 pb-7 sm:px-7 md:border-r">
            <StepNumber>1</StepNumber>
            <h3 className="text-[17px] leading-[22.1px] font-semibold text-ink">Set your hours &amp; prices</h3>
            <p className="text-sm leading-[21px] text-fg-secondary">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <div className="pt-3.5">
              <Button asChild size="sm">
                <Link href="/bookings/availability">
                  <CalendarIcon className="size-3.5" aria-hidden="true" />
                  Set hours &amp; prices
                </Link>
              </Button>
            </div>
          </li>
          <li className="flex flex-col gap-2.5 border-t border-border px-5 pt-6 pb-7 sm:px-7 md:border-t-0">
            <StepNumber>2</StepNumber>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[17px] leading-[22.1px] font-semibold text-ink">Let AI take brand calls</h3>
              <Chip tone="muted">Optional</Chip>
            </div>
            <p className="text-sm leading-[21px] text-fg-secondary">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}

function StepNumber({ children }: { children: string }) {
  return (
    <span className="flex size-[30px] items-center justify-center rounded-md bg-surface-sunken text-[13px] font-semibold text-fg">
      {children}
    </span>
  );
}
