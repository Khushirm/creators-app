import type { Metadata } from "next";

import { AuthShell } from "@/features/auth/auth-shell";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function AuthLayout({ children }: LayoutProps<"/auth">) {
  return <AuthShell>{children}</AuthShell>;
}
