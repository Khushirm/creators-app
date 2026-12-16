import { WarningIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface FieldMessageProps {
  id?: string;
  children: ReactNode;
  tone?: "error" | "hint";
  className?: string;
}

/** Inline validation row: 14px warning icon + Inter 12/14.5 copy (design: "Email Error Row"). */
export function FieldMessage({ id, children, tone = "error", className }: FieldMessageProps) {
  if (tone === "hint") {
    return (
      <p id={id} className={cn("font-inter text-xs leading-[14.5px] text-fg-tertiary", className)}>
        {children}
      </p>
    );
  }
  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "flex animate-fade-in items-center gap-1.5 font-inter text-xs leading-[14.5px] text-danger",
        className,
      )}
    >
      <WarningIcon className="size-3.5 shrink-0 text-fg" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
