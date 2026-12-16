"use client";

import { CreditCardIcon, ImageIcon, LinkSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { dmSans, figtree, urbanist } from "@/lib/fonts";
import { useAuthStore } from "@/stores/auth-store";

import { CREATOR_SITE_WIDTH, CreatorSite } from "./creator-site";
import { THEME_COLORS, THEME_FONTS, themeColorHex, themeFontFamily } from "./theme";

const FEATURES = [
  { icon: ImageIcon, label: "Post exclusive content for your subscribers" },
  { icon: CreditCardIcon, label: "Sell memberships & one-off unlocks" },
  { icon: LinkSimpleIcon, label: "Replace every other bio link with this one" },
];

/** 3g — Your Website (Preview + Customize). */
export function WebsiteStep() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const theme = useAuthStore((s) => s.theme);
  const setTheme = useAuthStore((s) => s.setTheme);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const [leaving, setLeaving] = useState<"complete" | "skip" | null>(null);

  const username = profile?.username ?? "username";
  const fullName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : "Your Name";

  function finish(kind: "complete" | "skip") {
    setLeaving(kind);
    completeOnboarding();
    if (kind === "complete") toast.success(`Your website is live at creators.app/${username}`);
    router.push("/bookings");
  }

  return (
    <div
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col gap-8 px-4 py-10 font-inter sm:px-12",
        figtree.variable,
        dmSans.variable,
        urbanist.variable,
      )}
    >
      <header className="flex flex-col gap-1 text-center">
        <h1 className="text-[26px] leading-[32px] font-bold text-fg sm:text-[30px] sm:leading-[36.3px]">
          Here&apos;s your website
        </h1>
        <p className="text-[15px] leading-[18.2px] text-fg-secondary">
          Preview and customize the look — you can always change this later.
        </p>
      </header>

      <div className="mt-2 flex flex-col gap-6 lg:flex-row lg:items-start">
        <BrowserFrame url={`creators.app/${username}`}>
          <CreatorSite
            name={fullName}
            avatar={profile?.avatar}
            accent={themeColorHex(theme.color)}
            fontFamily={themeFontFamily(theme.font)}
          />
        </BrowserFrame>

        <div className="flex w-full flex-col gap-3 lg:w-[512px] lg:shrink-0 lg:pt-1">
          <section
            aria-labelledby="customize-title"
            className="flex flex-col gap-6 rounded-3xl border border-border bg-surface p-7 shadow-[0_4px_16px_0_rgb(0_0_0/0.06)] lg:min-h-[574px]"
          >
            <div className="flex flex-col gap-6">
              <h2 id="customize-title" className="text-xl leading-[24.2px] font-bold text-fg">
                Make it yours
              </h2>
              <p className="text-[13px] leading-[15.7px] text-fg-secondary">
                Pick a look for your site. You can change this anytime.
              </p>
            </div>

            <fieldset className="flex flex-col gap-6">
              <legend className="mb-6 text-[13px] leading-[15.7px] font-medium text-fg-secondary">Color</legend>
              <div role="radiogroup" aria-label="Accent color" className="flex gap-4">
                {THEME_COLORS.map((c) => {
                  const selected = theme.color === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setTheme({ color: c.value })}
                      className="group flex w-12 flex-col items-center gap-1.5 rounded-md"
                    >
                      <span
                        className={cn(
                          "flex size-12 items-center justify-center rounded-full border-2 transition-colors",
                          selected ? "border-fg-input" : "border-transparent group-hover:border-border",
                        )}
                      >
                        <span className="size-9 rounded-full" style={{ backgroundColor: c.hex }} />
                      </span>
                      <span className="text-[11px] leading-[13.3px] text-fg-tertiary">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="flex flex-col">
              <legend className="mb-6 text-[13px] leading-[15.7px] font-medium text-fg-secondary">Font</legend>
              <div role="radiogroup" aria-label="Website font" className="flex flex-col gap-2.5">
                {THEME_FONTS.map((f) => {
                  const selected = theme.font === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setTheme({ font: f.value })}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-lg bg-surface-warm px-3.5 text-left transition-colors",
                        selected
                          ? "border-[1.5px] border-fg-input"
                          : "border border-border hover:border-[#cfccd4] hover:bg-[#ebe9e4]",
                      )}
                    >
                      <span className="w-[22px] text-lg leading-[23.4px] text-fg" style={{ fontFamily: f.cssVar }}>
                        Aa
                      </span>
                      <span className="text-[13px] leading-[15.7px] text-fg">{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </section>

          <section className="rounded-3xl border border-border bg-surface p-7 shadow-[0_4px_16px_0_rgb(0_0_0/0.06)]">
            <ul className="flex flex-col gap-6">
              {FEATURES.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 text-base leading-[19.4px] text-fg-secondary">
                  <Icon className="size-[19px] shrink-0" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:gap-[17px] lg:mt-3">
        <Button
          variant="accent"
          onClick={() => finish("complete")}
          loading={leaving === "complete"}
          disabled={leaving !== null}
          className="h-16 px-[21px] font-inter font-medium"
        >
          Complete Building the Website
        </Button>
        <Button
          variant="social"
          onClick={() => finish("skip")}
          loading={leaving === "skip"}
          disabled={leaving !== null}
          className="h-16 rounded-md px-[38px] font-inter font-normal"
        >
          Skip to Dashboard
        </Button>
      </div>
    </div>
  );
}

/** Browser chrome around the scaled site preview (design: 800×763, r16). The site keeps its desktop layout. */
function BrowserFrame({ url, children }: { url: string; children: ReactNode }) {
  const [scale, setScale] = useState(791 / CREATOR_SITE_WIDTH);
  const observer = useRef<ResizeObserver | null>(null);

  const measure = useCallback((el: HTMLDivElement | null) => {
    observer.current?.disconnect();
    if (!el) return;
    observer.current = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / CREATOR_SITE_WIDTH));
    observer.current.observe(el);
  }, []);

  return (
    <figure
      aria-label="Website preview"
      className="flex w-full min-w-0 flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_8px_24px_0_rgb(0_0_0/0.08)] lg:max-w-[800px]"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 bg-surface-warm pl-4" aria-hidden="true">
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="ml-0.5 truncate rounded-full bg-white px-3 py-[5px] text-xs leading-[14.5px] text-fg-tertiary">
          {url}
        </span>
      </div>
      <div
        className="preview-scroll aspect-[800/719] overflow-x-hidden overflow-y-auto"
        tabIndex={0}
        aria-label="Scrollable website preview"
      >
        <div ref={measure} className="w-full">
          <div inert style={{ zoom: scale }}>
            {children}
          </div>
        </div>
      </div>
    </figure>
  );
}
