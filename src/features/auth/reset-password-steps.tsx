"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { authApi } from "@/lib/mock/api";

import { BackButton, IdentifierChip, StepBody, StepHeading, useRequirePending } from "./auth-parts";

/** 3b-recovery-1 — Reset Password (Request). */
export function ResetPasswordStep() {
  const router = useRouter();
  const email = useRequirePending("email");
  const [submitting, setSubmitting] = useState(false);

  async function send() {
    setSubmitting(true);
    await authApi.requestPasswordReset(email);
    router.push("/auth/check-inbox");
  }

  return (
    <StepBody>
      <BackButton href="/auth/password" label="Back to password" />
      <IdentifierChip value={email} onEdit={() => router.push("/auth")} />
      <StepHeading title="Reset your password">We&apos;ll send a reset link to the email above.</StepHeading>
      <Button onClick={send} loading={submitting} fullWidth autoFocus>
        Send Reset Link
      </Button>
    </StepBody>
  );
}

/** 3b-recovery-2 — Check Your Inbox. */
export function CheckInboxStep() {
  const router = useRouter();
  const email = useRequirePending("email");
  const [resending, setResending] = useState(false);

  async function resend() {
    setResending(true);
    await authApi.requestPasswordReset(email);
    setResending(false);
    toast.success(`Reset link sent again to ${email}`);
  }

  return (
    <StepBody>
      <BackButton href="/auth/reset-password" label="Back" />
      <IdentifierChip value={email} onEdit={() => router.push("/auth")} />
      <StepHeading title="Check your inbox">We&apos;ve sent a password reset link to {email}.</StepHeading>
      <Button onClick={() => router.push("/auth/password")} fullWidth autoFocus>
        Back to Log In
      </Button>
      <p className="font-inter text-[13px] leading-[15.7px] text-fg-tertiary" aria-live="polite">
        Didn&apos;t get it?{" "}
        <button
          type="button"
          onClick={resend}
          disabled={resending}
          className="rounded-sm text-fg-tertiary underline-offset-2 hover:text-ink hover:underline disabled:opacity-60"
        >
          {resending ? "Sending…" : "Resend link"}
        </button>
      </p>
    </StepBody>
  );
}
