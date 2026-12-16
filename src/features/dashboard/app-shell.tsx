"use client";

import { ListIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { Dialog as RadixDialog } from "radix-ui";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { Spinner } from "@/components/ui/spinner";
import { nextAuthedRoute, useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/stores/hydration";

import { CallAlerts } from "../bookings/call-alerts";
import { Sidebar } from "./sidebar";

/**
 * Signed-in app frame: 266px sidebar (design: "Sidebar") on desktop, a top bar + drawer below lg.
 * Creators who haven't finished onboarding are sent back to where they left off.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();
  const session = useAuthStore((s) => s.session);
  const profile = useAuthStore((s) => s.profile);
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const ready = hydrated && Boolean(session) && Boolean(profile) && onboardingComplete;

  useEffect(() => {
    if (!hydrated) return;
    if (!session) router.replace("/auth");
    else if (!profile || !onboardingComplete) router.replace(nextAuthedRoute({ profile, onboardingComplete }));
  }, [hydrated, session, profile, onboardingComplete, router]);

  // Close the mobile drawer on navigation (state adjusted during render, not in an effect).
  const [drawerPath, setDrawerPath] = useState(pathname);
  if (pathname !== drawerPath) {
    setDrawerPath(pathname);
    setDrawerOpen(false);
  }

  return (
    <div className="min-h-dvh bg-surface">
      {!ready && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-white">
          <Spinner className="size-6 text-fg-tertiary" aria-label="Loading" />
        </div>
      )}

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[266px] [scrollbar-width:thin] overflow-y-auto border-r border-border-subtle bg-surface-sunken lg:block">
        <Sidebar />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur lg:hidden">
        <span className="flex items-center gap-2">
          <span className="size-6 rounded-sm bg-ink" aria-hidden="true" />
          <span className="text-base font-semibold text-fg">Creators.app</span>
        </span>
        <RadixDialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
          <RadixDialog.Trigger
            className="flex size-10 items-center justify-center rounded-lg text-fg hover:bg-surface-sunken"
            aria-label="Open navigation"
          >
            <ListIcon className="size-5" />
          </RadixDialog.Trigger>
          <RadixDialog.Portal>
            <RadixDialog.Overlay className="fixed inset-0 z-50 bg-ink/30 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
            <RadixDialog.Content className="fixed inset-y-0 left-0 z-50 w-[286px] max-w-[85vw] overflow-y-auto bg-surface-sunken shadow-drawer outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in">
              <RadixDialog.Title className="sr-only">Navigation</RadixDialog.Title>
              <RadixDialog.Close
                className="absolute top-5 right-4 flex size-8 items-center justify-center rounded-md text-fg hover:bg-[#eceef3]"
                aria-label="Close navigation"
              >
                <XIcon className="size-4" />
              </RadixDialog.Close>
              <Sidebar onNavigate={() => setDrawerOpen(false)} />
            </RadixDialog.Content>
          </RadixDialog.Portal>
        </RadixDialog.Root>
      </header>

      <div className="lg:pl-[266px]" aria-hidden={!ready || undefined}>
        <main key={ready ? "ready" : "pending"} className={ready ? undefined : "invisible"}>
          {children}
        </main>
      </div>

      {ready && <CallAlerts />}
    </div>
  );
}
