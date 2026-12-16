"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type SignInMethod = "email" | "phone";

export interface CreatorProfile {
  firstName: string;
  lastName: string;
  username: string;
  /** Cropped avatar as a data URL (300×300 JPEG). */
  avatar: string;
}

export type ThemeColor = "purple" | "charcoal" | "orange" | "red";
export type ThemeFont = "geist" | "figtree" | "dm-sans" | "urbanist";

export interface WebsiteTheme {
  color: ThemeColor;
  font: ThemeFont;
}

interface AuthState {
  /** In-progress sign-in (before a session exists). */
  pendingEmail: string;
  pendingPhone: string;
  /** Signed-in identity. */
  session: { method: SignInMethod; identifier: string; isNewAccount: boolean } | null;
  profile: CreatorProfile | null;
  theme: WebsiteTheme;
  /** True once the creator has finished or skipped the website step. */
  onboardingComplete: boolean;

  setPendingEmail: (email: string) => void;
  setPendingPhone: (phone: string) => void;
  /** `existingProfile` restores a returning creator who already finished onboarding. */
  signIn: (method: SignInMethod, identifier: string, isNewAccount: boolean, existingProfile?: CreatorProfile) => void;
  saveProfile: (profile: CreatorProfile) => void;
  setTheme: (theme: Partial<WebsiteTheme>) => void;
  completeOnboarding: () => void;
  signOut: () => void;
}

const initial = {
  pendingEmail: "",
  pendingPhone: "",
  session: null,
  profile: null,
  theme: { color: "purple", font: "geist" } as WebsiteTheme,
  onboardingComplete: false,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initial,
      setPendingEmail: (pendingEmail) => set({ pendingEmail }),
      setPendingPhone: (pendingPhone) => set({ pendingPhone }),
      signIn: (method, identifier, isNewAccount, existingProfile) =>
        set((s) => {
          if (isNewAccount)
            return { session: { method, identifier, isNewAccount }, profile: null, onboardingComplete: false };
          const profile = s.profile ?? existingProfile ?? null;
          return {
            session: { method, identifier, isNewAccount },
            profile,
            onboardingComplete: s.onboardingComplete || Boolean(existingProfile),
          };
        }),
      saveProfile: (profile) => set({ profile }),
      setTheme: (theme) => set((s) => ({ theme: { ...s.theme, ...theme } })),
      completeOnboarding: () => set({ onboardingComplete: true }),
      signOut: () => set({ ...initial }),
    }),
    {
      name: "creators-app:auth",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

/** Where a signed-in creator should land next, based on how far they got. */
export function nextAuthedRoute(state: Pick<AuthState, "profile" | "onboardingComplete">): string {
  if (!state.profile) return "/onboarding/profile";
  if (!state.onboardingComplete) return "/onboarding/website";
  return "/bookings";
}
