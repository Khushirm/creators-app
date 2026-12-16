"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/stores/hydration";

import { CREATOR_SITE_WIDTH, CreatorSite } from "./creator-site";
import { themeColorHex, themeFontFamily } from "./theme";

/**
 * The creator's public page at creators.app/{username}. In this demo the site lives in the
 * creator's own browser storage, so it resolves only for the signed-in creator's username.
 */
export function PublicSite() {
  const username = decodeURIComponent(useParams<{ username: string }>().username);
  const hydrated = useHydrated();
  const profile = useAuthStore((s) => s.profile);
  const theme = useAuthStore((s) => s.theme);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () => setScale(Math.min(1, window.innerWidth / CREATOR_SITE_WIDTH));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner className="size-6 text-fg-tertiary" aria-label="Loading" />
      </div>
    );
  }

  if (!profile || profile.username.toLowerCase() !== username.toLowerCase()) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl font-semibold text-ink">This page isn’t live yet</h1>
        <p className="max-w-sm text-sm text-fg-secondary">
          creators.app/{username} hasn’t been published. If it’s yours, sign in to finish setting it up.
        </p>
        <Link href="/auth" className="mt-2 text-sm font-semibold text-ink underline underline-offset-4">
          Sign in
        </Link>
      </main>
    );
  }

  return (
    <div className="overflow-x-hidden" style={{ zoom: scale }}>
      <CreatorSite
        name={`${profile.firstName} ${profile.lastName}`.trim()}
        avatar={profile.avatar}
        accent={themeColorHex(theme.color)}
        fontFamily={themeFontFamily(theme.font)}
      />
    </div>
  );
}
