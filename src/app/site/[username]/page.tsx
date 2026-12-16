import type { Metadata } from "next";
import { Suspense } from "react";

import { Spinner } from "@/components/ui/spinner";
import { PublicSite } from "@/features/website/public-site";

// Static so the route stays prerenderable; the creator's name is only known in the browser.
export const metadata: Metadata = {
  title: "Creator website",
};

/** The site's content lives in the creator's browser storage, so the page resolves on the client. */
export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <Spinner className="size-6 text-fg-tertiary" aria-label="Loading" />
        </div>
      }
    >
      <PublicSite />
    </Suspense>
  );
}
