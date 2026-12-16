import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** tailwind-merge aware of the custom radius/shadow scales defined in globals.css. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl"],
      shadow: ["card", "card-soft", "popover", "modal", "drawer", "toast", "thumb"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
