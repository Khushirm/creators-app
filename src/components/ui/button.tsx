import { Slot } from "radix-ui";
import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

type Variant = "primary" | "secondary" | "danger" | "danger-outline" | "accent" | "ghost" | "social";
type Size = "sm" | "md" | "lg" | "xl";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Shows a spinner, keeps the label for layout stability and blocks clicks. */
  loading?: boolean;
  /** Render the child element (e.g. a Next <Link>) with button styles. */
  asChild?: boolean;
  fullWidth?: boolean;
}

const base =
  "relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:not-disabled:scale-[0.985] disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-white hover:not-disabled:bg-ink-hover disabled:bg-surface-disabled disabled:text-fg-disabled aria-busy:bg-ink-soft aria-busy:text-white",
  secondary:
    "border border-border bg-surface text-ink hover:not-disabled:bg-surface-sunken hover:not-disabled:border-[#d5d2da] disabled:text-fg-disabled",
  danger: "bg-danger-button text-white hover:not-disabled:bg-[#c83c3c] disabled:opacity-60",
  "danger-outline":
    "border border-danger-button bg-surface text-danger-button hover:not-disabled:bg-[#fff5f5] disabled:opacity-60",
  accent:
    "bg-accent text-white hover:not-disabled:bg-accent-hover disabled:bg-surface-disabled disabled:text-fg-disabled",
  ghost: "text-fg hover:not-disabled:bg-surface-sunken disabled:text-fg-disabled",
  social:
    "border border-border bg-surface-social text-fg hover:not-disabled:bg-surface-warm-2 disabled:text-fg-disabled",
};

/*
 * Sizes map to the button specs in the design:
 *  sm  → 13px "Decline / Accept / Details" (pad 8/14, r10)
 *  md  → 14px "Manage availability" (pad 11/18, r10)
 *  lg  → 16px social buttons (h42, r12)
 *  xl  → 16px primary auth buttons (h48, r8)
 */
const sizes: Record<Size, string> = {
  sm: "h-[35px] rounded-lg px-3.5 text-[13px] leading-[16.9px]",
  md: "h-[42px] rounded-lg px-[18px] text-sm leading-[18.2px]",
  lg: "h-[42px] rounded-xl px-6 text-base leading-6",
  xl: "h-12 rounded-md px-6 text-base leading-6",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "xl",
    loading = false,
    asChild = false,
    fullWidth,
    className,
    children,
    disabled,
    type,
    ...props
  },
  ref,
) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? "button")}
      className={cn(base, variants[variant], sizes[size], fullWidth && "w-full", className)}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && (
            <span className="absolute inset-0 flex items-center justify-center">
              <Spinner className="size-4" />
            </span>
          )}
          <span className={cn("inline-flex items-center gap-2", loading && "invisible")}>{children}</span>
        </>
      )}
    </Comp>
  );
});
