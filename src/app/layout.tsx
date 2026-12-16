import type { Metadata, Viewport } from "next";

import { StoreHydrator } from "@/components/store-hydrator";
import { Toaster } from "@/components/ui/toast";
import { geist, inter, manrope } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Creators.app — Get booked for 1:1 calls",
    template: "%s · Creators.app",
  },
  description: "Sign in, set up your creator profile and manage 1:1 call bookings from fans and brands.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${inter.variable} ${manrope.variable} h-full antialiased`}>
      <body className="min-h-full bg-surface font-sans text-fg">
        {children}
        <Toaster />
        <StoreHydrator />
      </body>
    </html>
  );
}
