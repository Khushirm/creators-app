import type { Metadata } from "next";

import { WebsiteStep } from "@/features/website/website-step";

export const metadata: Metadata = {
  title: "Here’s your website",
};

export default function WebsitePage() {
  return <WebsiteStep />;
}
