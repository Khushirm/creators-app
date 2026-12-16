import type { Metadata } from "next";

import { HomePlaceholder } from "@/features/dashboard/home-placeholder";

export const metadata: Metadata = {
  title: "Home",
};

export default function Page() {
  return <HomePlaceholder />;
}
