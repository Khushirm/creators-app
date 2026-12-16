import { LandingPage } from "@/features/landing/landing-page";
import { cn } from "@/lib/cn";

/**
 * The landing page rendered behind auth/onboarding cards.
 * Design: entry step = white 80% wash + 4px blur; later steps = white 50% wash + 18.6px blur.
 */
export function BlurredBackdrop({ intensity = "strong" }: { intensity?: "light" | "strong" }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden select-none" aria-hidden="true">
      <div className="absolute inset-0 isolate">
        <LandingPage backdrop />
      </div>
      <div
        className={cn(
          "absolute inset-0 transition-[backdrop-filter,background-color] duration-500",
          intensity === "light" ? "bg-white/80 backdrop-blur-[4px]" : "bg-white/50 backdrop-blur-[18.6px]",
        )}
      />
    </div>
  );
}
