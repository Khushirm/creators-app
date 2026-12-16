import type { Metadata } from "next";

import { AvailabilityPage } from "@/features/availability/availability-page";

export const metadata: Metadata = {
  title: "Availability",
};

export default function Page() {
  return <AvailabilityPage />;
}
