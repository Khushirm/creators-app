import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  /** Element rendered inside the field on the right (e.g. password visibility toggle). */
  trailing?: ReactNode;
  /** Font family used by the design for this field (auth = Geist, profile = Inter). */
  font?: "geist" | "inter";
  containerClassName?: string;
}

/**
 * 56px text field from the design (Textfield component):
 * pad 0/16, r8, 1px #E2E0E6 border; error state swaps to a 1.5px #DB332E border.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { invalid, trailing, font = "geist", className, containerClassName, ...props },
  ref,
) {
  return (
    <div
      className={cn(
        "group relative flex h-14 w-full items-center rounded-md border border-border bg-surface transition-[border-color,box-shadow] duration-150",
        "focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgb(24_23_29/0.08)]",
        invalid &&
          "border-danger shadow-[inset_0_0_0_0.5px_var(--color-danger)] focus-within:border-danger focus-within:shadow-[inset_0_0_0_0.5px_var(--color-danger),0_0_0_3px_rgb(219_51_46/0.12)]",
        containerClassName,
      )}
    >
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-full w-full min-w-0 rounded-md bg-transparent px-4 text-base leading-6 text-fg outline-none placeholder:text-fg-tertiary",
          "focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
          font === "inter" && "font-inter",
          trailing && "pr-12",
          className,
        )}
        {...props}
      />
      {trailing && <div className="absolute inset-y-0 right-4 flex items-center">{trailing}</div>}
    </div>
  );
});
