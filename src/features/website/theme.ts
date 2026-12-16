import type { ThemeColor, ThemeFont } from "@/stores/auth-store";

export const THEME_COLORS: { value: ThemeColor; label: string; hex: string }[] = [
  { value: "purple", label: "Purple", hex: "#592eff" },
  { value: "charcoal", label: "Charcoal", hex: "#000100" },
  { value: "orange", label: "Orange", hex: "#ff4d00" },
  { value: "red", label: "Red", hex: "#e9281f" },
];

export const THEME_FONTS: { value: ThemeFont; label: string; cssVar: string }[] = [
  { value: "geist", label: "Geist", cssVar: "var(--font-geist)" },
  { value: "figtree", label: "Figtree", cssVar: "var(--font-figtree)" },
  { value: "dm-sans", label: "DM Sans", cssVar: "var(--font-dm-sans)" },
  { value: "urbanist", label: "Urbanist", cssVar: "var(--font-urbanist)" },
];

export function themeColorHex(color: ThemeColor): string {
  return THEME_COLORS.find((c) => c.value === color)?.hex ?? THEME_COLORS[0].hex;
}

export function themeFontFamily(font: ThemeFont): string {
  return THEME_FONTS.find((f) => f.value === font)?.cssVar ?? THEME_FONTS[0].cssVar;
}
