"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/stores/hydration";

/**
 * Onboarding requires a session; signed-out visitors are sent to sign in.
 * The page segment is always rendered (so it can be prerendered) but stays hidden until the
 * persisted stores hydrate; the key remounts it so form state initialises from persisted data.
 */
export function OnboardingShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const session = useAuthStore((s) => s.session);
  const ready = hydrated && Boolean(session);

  useEffect(() => {
    if (hydrated && !session) router.replace("/auth");
  }, [hydrated, session, router]);

  return (
    <>
      {!ready && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-white">
          <Spinner className="size-6 text-fg-tertiary" aria-label="Loading" />
        </div>
      )}
      <div
        key={ready ? "ready" : "pending"}
        className={ready ? undefined : "invisible"}
        aria-hidden={!ready || undefined}
      >
        {children}
      </div>
    </>
  );
}
