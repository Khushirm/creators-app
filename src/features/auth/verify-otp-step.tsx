"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { FieldMessage } from "@/components/ui/field-message";
import { toast } from "@/components/ui/toast";
import { ApiError, authApi } from "@/lib/mock/api";
import { DEMO } from "@/lib/mock/seed";
import { formatIndianMobile } from "@/lib/validation";
import { nextAuthedRoute, useAuthStore } from "@/stores/auth-store";

import { BackButton, StepBody, StepHeading, useRequirePending } from "./auth-parts";
import { OtpInput } from "./otp-input";

const RESEND_SECONDS = 30;

/** 3e — OTP Verification. */
export function VerifyOtpStep() {
  const router = useRouter();
  const phone = useRequirePending("phone");
  const signIn = useAuthStore((s) => s.signIn);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);
  const announced = useRef(false);
  const id = useId();

  // There is no SMS gateway in this prototype — surface the demo code once.
  useEffect(() => {
    if (!phone || announced.current) return;
    announced.current = true;
    toast.neutral(`Demo mode · Your verification code is ${DEMO.otpCode}`, { duration: 8000 });
  }, [phone]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [secondsLeft]);

  async function onSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (code.length !== 6 || submitting) return;
    setSubmitting(true);
    try {
      await authApi.verifyOtp(phone, code);
      signIn("phone", phone, true);
      router.push(nextAuthedRoute(useAuthStore.getState()));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  async function resend() {
    setResending(true);
    await authApi.sendOtp(phone);
    setResending(false);
    setSecondsLeft(RESEND_SECONDS);
    setCode("");
    setError(null);
    toast.neutral(`New code sent · Demo code is ${DEMO.otpCode}`, { duration: 6000 });
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby={`${id}-title`}>
      <StepBody>
        <BackButton href="/auth/phone" label="Back to mobile number" />
        <StepHeading id={`${id}-title`} title="Enter verification code">
          We sent a 6-digit code to {formatIndianMobile(phone)}.
        </StepHeading>
        <OtpInput
          value={code}
          autoFocus
          invalid={Boolean(error)}
          describedBy={error ? `${id}-error` : undefined}
          onChange={(v) => {
            setCode(v);
            setError(null);
          }}
        />
        {error && <FieldMessage id={`${id}-error`}>{error}</FieldMessage>}
        <p className="flex items-center justify-center gap-1 text-xs leading-4 text-fg-secondary" aria-live="polite">
          Didn&apos;t get a code?
          {secondsLeft > 0 ? (
            <span className="text-fg tabular-nums">
              Resend in {mm}:{ss}
            </span>
          ) : (
            <button
              type="button"
              onClick={resend}
              disabled={resending}
              className="rounded-sm font-semibold text-ink hover:underline disabled:opacity-60"
            >
              {resending ? "Sending…" : "Resend code"}
            </button>
          )}
        </p>
        <Button type="submit" disabled={code.length !== 6} loading={submitting} fullWidth>
          Verify
        </Button>
      </StepBody>
    </form>
  );
}
