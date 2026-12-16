import {
  CaretDownIcon,
  ImageIcon,
  LockIcon,
  PaperPlaneTiltIcon,
  PlayIcon,
  PushPinIcon,
  SealCheckIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface CreatorSiteProps {
  name: string;
  avatar?: string;
  accent: string;
  fontFamily: string;
}

/** Design width of the creator site ("1a — Creator Website Home (Desktop)") before the preview scales it. */
export const CREATOR_SITE_WIDTH = 1440;

const highlights = ["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"];

/**
 * The creator's public site, as previewed on "Here's your website". Built at real size;
 * the preview frame scales it down (the design draws it at 0.549×).
 */
export function CreatorSite({ name, avatar, accent, fontFamily }: CreatorSiteProps) {
  return (
    <div
      className="w-[1440px] bg-white text-[#353241] [&_*]:transition-[background-color,color,border-color] [&_*]:duration-300"
      style={{ fontFamily, "--site-accent": accent } as CSSProperties}
    >
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-[72px] items-center justify-between border-b border-[#e2e0e6] bg-white px-10">
        <nav className="flex items-center gap-8 text-base leading-[21px] font-semibold">
          <span className="relative text-[#353241]">
            Home
            <span className="absolute inset-x-0 -bottom-1.5 h-0.5 bg-[#353241]" />
          </span>
          <span className="text-[#5f5f69]">Exclusive</span>
        </nav>
        <div className="flex items-center gap-4">
          <span className="text-base leading-[21px] font-semibold">Log In</span>
          <SiteButton className="px-6">Join</SiteButton>
          <span className="flex size-9 items-center justify-center rounded-full bg-[#fafaf8]">
            <PaperPlaneTiltIcon className="size-4 text-[#5f5f69]" />
          </span>
        </div>
      </header>

      <div className="flex gap-6 px-20 pb-16">
        {/* Column 1 · Profile */}
        <aside className="flex w-[384px] shrink-0 flex-col gap-6 pt-5">
          <section className="overflow-hidden rounded-t-5xl rounded-b-3xl bg-[#f1f0ec] pb-5">
            <div className="relative h-[400px] overflow-hidden rounded-5xl">
              {/* eslint-disable-next-line @next/next/no-img-element -- decorative sample cover inside a scaled preview */}
              <img src="/images/maya-hero.png" alt="" className="size-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-b from-black/0 to-black/60" />
            </div>
            <div className="relative -mt-[52px] flex flex-col items-center gap-[15px] px-[22px]">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className="flex size-[108px] items-center justify-center rounded-full border-[3px] bg-white p-1.5"
                  style={{ borderColor: "var(--site-accent)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- data URL avatar */}
                  <img
                    src={avatar || "/images/maya-avatar.png"}
                    alt=""
                    className="size-full rounded-full object-cover"
                  />
                </span>
                <span className="flex items-center gap-1.5 text-[22px] leading-[28.6px] font-semibold">
                  {name}
                  <SealCheckIcon className="size-[18px] text-[#5f5f69]" />
                </span>
              </div>
              <p className="text-center text-[13px] leading-[17px] text-[#5f5f69]">
                Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that
                feels good, one mindful step at a time{" "}
                <span className="font-semibold" style={{ color: "var(--site-accent)" }}>
                  see more
                </span>
              </p>
              <div className="grid w-full grid-cols-2 gap-2.5">
                <SiteButton>Send Enquiry</SiteButton>
                <span className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-[#e2e0e6] bg-white text-base font-semibold">
                  Connect
                  <CaretDownIcon className="size-3.5" />
                </span>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-[18px] overflow-hidden rounded-3xl bg-[#f1f0ec] p-3">
            <h3 className="text-lg leading-[23.4px] font-semibold">Highlights</h3>
            <div className="flex gap-2">
              {highlights.map((label) => (
                <div key={label} className="flex w-[60px] shrink-0 flex-col items-center gap-1.5">
                  <span className="size-[60px] rounded-xl bg-[repeating-conic-gradient(#e7e5e0_0_25%,#f6f5f2_0_50%)] bg-[length:12px_12px]" />
                  <span className="text-[10px] leading-[13px] font-medium text-[#5f5f69]">{label}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>

        {/* Column 2 · Posts */}
        <main className="flex w-[550px] shrink-0 flex-col gap-[14px] pt-5">
          <div className="flex gap-2.5">
            {["All", "Members Only", "Public"].map((chip, i) => (
              <span
                key={chip}
                className={cn(
                  "rounded-[18px] px-4 py-[9px] text-sm leading-[18px] font-semibold",
                  i === 0 ? "bg-[#353241] text-white" : "border border-[#e2e0e6] bg-white text-[#5f5f69]",
                )}
              >
                {chip}
              </span>
            ))}
          </div>
          <h3 className="text-[15px] leading-[19.5px] font-semibold">Recent</h3>

          <Post
            meta={
              <span className="flex items-center gap-1.5">
                <span className="flex items-center gap-1 font-semibold">
                  <PushPinIcon className="size-3" /> Pinned
                </span>
                1h ago
              </span>
            }
            caption="Sunday market haul + what’s in my studio bag this week"
          >
            <div className="grid h-[340px] grid-cols-[319px_1fr_1fr] grid-rows-2 gap-0.5 overflow-hidden rounded-3xl">
              <Placeholder className="row-span-2" />
              <Placeholder />
              <Placeholder />
              <Placeholder />
              <Placeholder overlay="+3" />
            </div>
          </Post>
          <Divider />
          <Post meta="2h ago">
            <p className="text-[13px] leading-[17px]">
              Three things I wish someone told me before my first year of teaching yoga: your body will not look like
              your students’ bodies, rest is a practice not a reward, and the...
            </p>
            <span className="text-[13px] leading-[17px] font-semibold text-[#18171d]">see more</span>
          </Post>
          <Divider />
          <Post meta="5h ago" caption="Studio shoot">
            <div className="grid h-[340px] grid-cols-[319px_1fr] grid-rows-2 gap-0.5 overflow-hidden rounded-3xl">
              <Placeholder className="row-span-2" />
              <Placeholder />
              <Placeholder />
            </div>
          </Post>
          <Divider />
          <Post meta="18h ago" caption="Quick tip: reset your breath before a hard set">
            <div className="flex justify-center">
              <div className="relative flex h-[440px] w-[248px] items-center justify-center rounded-3xl bg-[#242429]">
                <span className="flex size-[53px] items-center justify-center rounded-full bg-white/92">
                  <PlayIcon weight="fill" className="size-[18px] text-[#18171d]" />
                </span>
                <span className="absolute right-2.5 bottom-3.5 rounded-[7px] bg-black/55 px-[9px] py-1 text-xs font-semibold text-white">
                  0:48
                </span>
              </div>
            </div>
          </Post>
          <Divider />
          <Post
            meta={
              <span className="flex w-full items-center justify-between">
                20h ago
                <span className="rounded-[7px] bg-[#e6ecff] px-[9px] py-1 text-[11px] font-semibold text-[#3753ca]">
                  New Post
                </span>
              </span>
            }
            caption="“Zone 2 cardio this week — who’s in?”"
          />
          <Divider />
          <Post
            meta={
              <span className="flex w-full items-center justify-between">
                2 days ago
                <span className="flex items-center gap-1 rounded-[7px] bg-[#fce9e9] px-[9px] py-1 text-[11px] font-semibold text-[#9c2227]">
                  <LockIcon weight="fill" className="size-2.5" /> PPV
                </span>
              </span>
            }
            caption="Full flow: 30-minute evening unwind"
          >
            <div className="relative flex h-[310px] items-center justify-center overflow-hidden rounded-3xl bg-[#242429]">
              <VideoCameraIcon className="size-7 text-white/40" />
              <span className="absolute inset-0 bg-black/40" />
              <LockIcon weight="fill" className="absolute size-8 text-white/90" />
            </div>
          </Post>
        </main>

        {/* Column 3 · Announcements + Subscriptions */}
        <aside className="flex w-[300px] shrink-0 flex-col gap-6 pt-5">
          <div className="flex flex-col items-center gap-2">
            <div
              className="relative flex h-[280px] w-full flex-col justify-between overflow-hidden rounded-5xl p-5 text-white"
              style={{ backgroundImage: "linear-gradient(160deg, var(--site-accent) 0%, #1f192f 100%)" }}
            >
              <span className="absolute -top-16 -right-16 size-48 rounded-full bg-white/8" />
              <span className="relative flex w-fit items-center gap-1.5 rounded-md bg-white/16 px-2.5 py-[5px] text-[11px] leading-[14px] font-semibold">
                <span className="size-1.5 rounded-full bg-[#ff6b6b]" />
                UPCOMING EVENT
              </span>
              <div className="relative flex flex-col gap-3">
                <p className="text-xl leading-[26px] font-semibold">
                  Live Q&amp;A: Building a<br />
                  Slow Morning Routine
                </p>
                <p className="text-[13px] leading-[17px] text-white/75">Sun, Aug 24 · 7:00 PM</p>
                <span className="w-fit rounded-[10px] bg-white px-4 py-[9px] text-[13px] leading-[17px] font-semibold text-[#353241]">
                  Set Reminder
                </span>
              </div>
            </div>
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-[5px] w-10 rounded-full bg-[#353241]" />
              <span className="size-[5px] rounded-full bg-[#d0cecb]" />
              <span className="size-[5px] rounded-full bg-[#d0cecb]" />
            </div>
          </div>

          <div className="flex flex-col gap-[13px]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg leading-[23.4px] font-semibold">Subscriptions</h3>
              <span className="text-[13px] font-semibold text-[#18171d]">View all ›</span>
            </div>
            <Plan name="Community" price="₹199" perks="Community posts & Lives" />
            <Plan name="Inner Circle" price="₹599" perks="Everything + 1:1 access" />
            <div className="flex justify-end">
              <span className="rounded-full bg-[#353241] px-[18px] py-[13px] text-sm leading-[18px] font-semibold text-white">
                Create your own website
              </span>
            </div>
          </div>
        </aside>
      </div>

      <footer className="border-t border-[#e2e0e6] px-20 py-8">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span className="text-[#5f5f69]">Powered by Creators.app</span>
          <span>2.4K Subscribers</span>
        </div>
      </footer>
    </div>
  );
}

function SiteButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn("flex h-12 items-center justify-center rounded-md text-base font-semibold text-white", className)}
      style={{ backgroundColor: "var(--site-accent)" }}
    >
      {children}
    </span>
  );
}

function Post({ meta, caption, children }: { meta: ReactNode; caption?: string; children?: ReactNode }) {
  return (
    <article className="flex flex-col gap-3">
      <div className="flex text-[13px] leading-[17px] text-[#6c6c77]">{meta}</div>
      {children}
      {caption && <p className="text-base leading-[21px] font-medium">{caption}</p>}
    </article>
  );
}

function Placeholder({ className, overlay }: { className?: string; overlay?: string }) {
  return (
    <div className={cn("relative flex items-center justify-center bg-[#d0cecb]", className)}>
      <ImageIcon className="size-5 text-[#5f5f69]" />
      {overlay && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-2xl font-semibold text-white">
          {overlay}
        </span>
      )}
    </div>
  );
}

function Divider() {
  return <hr className="border-[#f0eeeb]" />;
}

function Plan({ name, price, perks }: { name: string; price: string; perks: string }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-3xl border border-[#e2e0e6] bg-[#f1f0ec] p-5">
      <div className="flex flex-col gap-1">
        <span className="text-base leading-[21px] font-semibold">{name}</span>
        <span className="flex items-baseline gap-0.5">
          <span className="text-[22px] leading-[28.6px] font-semibold">{price}</span>
          <span className="text-[13px] text-[#6c6c77]">/mo</span>
        </span>
        <span className="text-[13px] leading-[17px] text-[#5f5f69]">{perks}</span>
      </div>
      <SiteButton>Subscribe</SiteButton>
    </div>
  );
}
