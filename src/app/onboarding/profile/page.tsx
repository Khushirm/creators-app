import type { Metadata } from "next";

import { BlurredBackdrop } from "@/components/blurred-backdrop";
import { ProfileForm } from "@/features/onboarding/profile-form";

export const metadata: Metadata = {
  title: "Complete your profile",
};

export default function ProfilePage() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center px-4 py-10 sm:px-6">
      <BlurredBackdrop intensity="strong" />
      <ProfileForm />
    </div>
  );
}
