import type { Metadata } from "next";

import { OnboardingShell } from "@/features/onboarding/onboarding-shell";

export const metadata: Metadata = {
  title: "Set up your profile",
};

export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return <OnboardingShell>{children}</OnboardingShell>;
}
