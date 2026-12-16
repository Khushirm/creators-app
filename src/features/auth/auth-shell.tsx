"use client";

import { motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { AnimatedHeight } from "@/components/animated-height";
import { BlurredBackdrop } from "@/components/blurred-backdrop";
import { nextAuthedRoute, useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/stores/hydration";

/**
 * Shared frame for every auth step: the blurred landing page and a centred 560px card
 * (design: "Auth Card" — r24, 1px #E2E0E6, shadow 0 4 12 rgba(0,0,0,.08)) whose height
 * animates between steps.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const session = useAuthStore((s) => s.session);

  // Already signed in → continue where the creator left off.
  useEffect(() => {
    if (hydrated && session) router.replace(nextAuthedRoute(useAuthStore.getState()));
  }, [hydrated, session, router]);

  const isEntry = pathname === "/auth" || pathname === "/auth/phone";

  return (
    <div className="relative flex min-h-dvh items-center justify-center px-4 py-10 sm:px-6">
      <BlurredBackdrop intensity={isEntry ? "light" : "strong"} />
      <main className="relative w-full max-w-[560px]">
        <AnimatedHeight className="rounded-5xl border border-border bg-surface shadow-card">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatedHeight>
      </main>
    </div>
  );
}
