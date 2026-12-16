import { DM_Sans, Figtree, Geist, Inter, Manrope, Urbanist } from "next/font/google";

/** Primary UI typeface used across the product (Figma: Geist). */
export const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

/** Used by the profile-completion screens and inline validation copy in the design. */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter-family",
  display: "swap",
});

/** Used by the sidebar website pill and account block in the design. */
export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope-family",
  display: "swap",
});

/* Website-theme fonts offered on the "Here's your website" step. Loaded lazily (no preload). */
export const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap", preload: false });
export const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", preload: false });
export const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist", display: "swap", preload: false });
