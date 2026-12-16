"use client";

import { ArrowLeftIcon, EyeIcon, EyeSlashIcon } from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { forwardRef, useEffect, useState, type ReactNode } from "react";

import { TextField, type TextFieldProps } from "@/components/ui/text-field";
import { cn } from "@/lib/cn";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/stores/hydration";

/** Inner layout of a single-section auth step (design: pad 48, gap 24). */
export function StepBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-6 p-6 sm:p-12", className)}>{children}</div>;
}

export function BackButton({ href, label = "Back" }: { href: string; label?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.push(href)}
      aria-label={label}
      className="-m-2 flex size-8 items-center justify-center self-start rounded-md text-fg-secondary transition-colors hover:bg-surface-sunken hover:text-ink"
    >
      <ArrowLeftIcon className="size-4" />
    </button>
  );
}

/** Read-only identifier with an Edit action (design: "Email Chip" — #F1F0EC, r8, h56). */
export function IdentifierChip({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="flex h-14 items-center justify-between gap-3 rounded-md bg-surface-warm px-4">
      <span className="truncate text-base leading-6 text-fg">{value}</span>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 rounded-sm text-base leading-6 font-semibold text-ink hover:underline"
      >
        Edit
      </button>
    </div>
  );
}

export function StepHeading({ id, title, children }: { id?: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 id={id} className="text-lg leading-7 font-medium text-fg">
        {title}
      </h1>
      {children && <p className="text-base leading-6 text-fg-secondary">{children}</p>}
    </div>
  );
}

/** Password field with the visibility toggle from the design. */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<TextFieldProps, "type" | "trailing">>(
  function PasswordInput(props, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <TextField
        ref={ref}
        type={visible ? "text" : "password"}
        trailing={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="flex size-8 items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-sunken"
          >
            {visible ? <EyeSlashIcon className="size-5" /> : <EyeIcon className="size-5" />}
          </button>
        }
        {...props}
      />
    );
  },
);

/** Steps that need an identifier from a previous step bounce back to /auth when opened directly. */
export function useRequirePending(kind: "email" | "phone"): string {
  const router = useRouter();
  const hydrated = useHydrated();
  const value = useAuthStore((s) => (kind === "email" ? s.pendingEmail : s.pendingPhone));
  const session = useAuthStore((s) => s.session);

  useEffect(() => {
    if (hydrated && !value && !session) router.replace(kind === "phone" ? "/auth/phone" : "/auth");
  }, [hydrated, value, session, kind, router]);

  return value;
}
