"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

import { cn } from "@/lib/cn";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  invalid?: boolean;
  describedBy?: string;
  autoFocus?: boolean;
}

/**
 * Segmented one-time-code input (design: "OTP Row" — six 56×56 boxes, Inter 500 20px).
 * Supports typing, paste of the full code, backspace/arrow navigation and SMS autofill.
 */
export function OtpInput({ value, onChange, length = 6, invalid, describedBy, autoFocus }: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const focus = (i: number) => {
    const el = refs.current[Math.max(0, Math.min(length - 1, i))];
    el?.focus();
    el?.select();
  };

  const setAt = (index: number, chars: string) => {
    const next = digits.slice();
    let i = index;
    for (const ch of chars) {
      if (i >= length) break;
      next[i++] = ch;
    }
    onChange(next.join("").slice(0, length));
    focus(Math.min(i, length - 1));
  };

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = digits.slice();
      if (next[i]) {
        next[i] = "";
        onChange(next.join(""));
      } else if (i > 0) {
        next[i - 1] = "";
        onChange(next.join(""));
        focus(i - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const onPaste = (i: number) => (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    setAt(i, pasted);
  };

  return (
    <div
      role="group"
      aria-label="Verification code"
      aria-describedby={describedBy}
      className={cn("flex justify-between gap-2", invalid && "animate-shake")}
    >
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={length}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && i === 0}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          value={digit}
          onFocus={(e) => e.target.select()}
          onKeyDown={onKeyDown(i)}
          onPaste={onPaste(i)}
          onChange={(e) => {
            const chars = e.target.value.replace(/\D/g, "");
            if (!chars) return;
            // Typing over a filled box replaces it; multi-char input (autofill) spreads across boxes.
            setAt(i, chars.length > 1 && digit ? chars.replace(digit, "") || chars : chars);
          }}
          className={cn(
            "size-12 min-w-0 rounded-md border border-border bg-surface text-center font-inter text-xl leading-[24.2px] font-medium text-fg-input caret-ink transition-[border-color,box-shadow] outline-none sm:size-14",
            "focus:border-ink focus:shadow-[0_0_0_3px_rgb(24_23_29/0.08)]",
            invalid && "border-[1.5px] border-danger text-danger focus:border-danger",
          )}
        />
      ))}
    </div>
  );
}
