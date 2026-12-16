import Link from "next/link";

import { cn } from "@/lib/cn";

interface LandingPageProps {
  /** When rendered as the blurred backdrop behind auth/onboarding, it is inert and hidden from AT. */
  backdrop?: boolean;
}

const navLinks = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"];

/** "Landing Page — Lo-Fi (Dummy)" from the design — the product's placeholder marketing page. */
export function LandingPage({ backdrop = false }: LandingPageProps) {
  return (
    <div
      className="min-h-full bg-[#fafafa] font-inter"
      aria-hidden={backdrop || undefined}
      inert={backdrop || undefined}
    >
      <header className="sticky top-0 z-10 flex h-[65px] items-center justify-between bg-surface-stat px-4 sm:px-6">
        <div className="h-6 w-[110px] bg-[#bfbfbf]" role="img" aria-label="Logo placeholder" />
        <nav aria-label="Primary" className="absolute left-[417px] hidden items-center gap-8 bg-white lg:flex">
          {navLinks.map((label) => (
            <a key={label} href="#" className="text-sm leading-[16.9px] text-[#737373] hover:text-[#333]">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/auth" className="text-sm leading-[16.9px] text-[#000100] hover:underline">
            Sign In
          </Link>
          <Link
            href="/auth"
            className="rounded-xs bg-[#1e1e1e] px-4 py-2 text-sm leading-[16.9px] text-white transition-colors hover:bg-black"
          >
            Join as a Creator
          </Link>
        </div>
      </header>

      <main className="flex flex-col items-center gap-5 px-6 pt-24 pb-24">
        <p className="text-xs leading-[14.5px] tracking-[0.1em] text-[#8c8c8c]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="max-w-[760px] text-center text-[34px] leading-[1.2] font-bold tracking-[-0.01em] text-[#333] sm:text-5xl sm:leading-[58.1px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="max-w-[560px] text-center text-lg leading-[21.8px] text-[#737373]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content
          is finalized.
        </p>
        <div className="flex gap-3">
          <Link
            href="/auth"
            className="rounded-xs bg-[#4d4d4d] px-6 py-3 text-sm leading-[16.9px] text-white transition-colors hover:bg-[#333]"
          >
            Get Started
          </Link>
          <a
            href="#"
            className="rounded-xs border border-[#b3b3b3] px-6 py-[12.5px] text-sm leading-[16.9px] text-[#4d4d4d] hover:bg-white"
          >
            Learn More
          </a>
        </div>
        <div
          className={cn(
            "flex aspect-[1000/460] w-full max-w-[1000px] items-center justify-center bg-[#d9d9d9] text-sm text-[#8c8c8c]",
          )}
        >
          IMAGE PLACEHOLDER
        </div>
      </main>
    </div>
  );
}
