"use client";

import { CheckIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { create } from "zustand";

import { cn } from "@/lib/cn";

type ToastTone = "success" | "neutral" | "error";

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
  action?: ToastAction;
  duration: number;
}

interface ToastState {
  toasts: Toast[];
  push: (toast: Omit<Toast, "id" | "duration" | "tone"> & { tone?: ToastTone; duration?: number }) => number;
  dismiss: (id: number) => void;
}

let nextId = 1;

const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: ({ tone = "success", duration = 4200, ...toast }) => {
    const id = nextId++;
    // One toast at a time, like the design — the newest replaces the previous one.
    set({ toasts: [{ id, tone, duration, ...toast }] });
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Imperative API usable from event handlers and stores. */
export const toast = {
  success: (message: string, opts?: { action?: ToastAction; duration?: number }) =>
    useToastStore.getState().push({ message, tone: "success", ...opts }),
  neutral: (message: string, opts?: { action?: ToastAction; duration?: number }) =>
    useToastStore.getState().push({ message, tone: "neutral", ...opts }),
  error: (message: string, opts?: { action?: ToastAction; duration?: number }) =>
    useToastStore.getState().push({ message, tone: "error", ...opts }),
  dismiss: (id: number) => useToastStore.getState().dismiss(id),
};

function ToastItem({ toast: t }: { toast: Toast }) {
  const dismiss = useToastStore((s) => s.dismiss);

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(t.id), t.duration);
    return () => window.clearTimeout(timer);
  }, [t.id, t.duration, dismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className={cn(
        "pointer-events-auto flex max-w-[calc(100vw-32px)] items-center gap-3 rounded-xl px-4 py-3 text-[13px] leading-[16.9px] font-medium text-white shadow-[0_8px_24px_0_rgb(0_0_0/0.25)]",
        t.tone === "success" && "bg-success-toast",
        t.tone === "neutral" && "bg-ink",
        t.tone === "error" && "bg-danger",
      )}
    >
      {t.tone === "error" ? (
        <WarningIcon className="size-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckIcon className="size-4 shrink-0" aria-hidden="true" />
      )}
      <span>{t.message}</span>
      {t.action && (
        <button
          type="button"
          onClick={() => {
            t.action?.onClick();
            dismiss(t.id);
          }}
          className="ml-1 rounded-sm font-bold underline-offset-2 hover:underline focus-visible:outline-white"
        >
          {t.action.label}
        </button>
      )}
    </motion.div>
  );
}

/** Mount once in the root layout. Announces messages politely to assistive tech. */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-8 z-[60] flex flex-col items-center gap-2 px-4"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}
