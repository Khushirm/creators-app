"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { FieldMessage } from "@/components/ui/field-message";
import { ApiError, authApi } from "@/lib/mock/api";
import { DEMO } from "@/lib/mock/seed";
import { nextAuthedRoute, useAuthStore } from "@/stores/auth-store";

import { BackButton, IdentifierChip, PasswordInput, StepBody, StepHeading, useRequirePending } from "./auth-parts";

/** 3b — Continue with Email (Existing Account). */
export function PasswordStep() {
  const router = useRouter();
  const email = useRequirePending("email");
  const signIn = useAuthStore((s) => s.signIn);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!password || submitting) return;
    setSubmitting(true);
    try {
      await authApi.signIn(email, password);
      // The seeded demo account already finished onboarding.
      const existing =
        email === DEMO.existingEmail
          ? { firstName: "Aanya", lastName: "Kapoor", username: "aanya", avatar: "" }
          : undefined;
      signIn("email", email, false, existing);
      router.push(nextAuthedRoute(useAuthStore.getState()));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
      inputRef.current?.select();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby={`${id}-title`}>
      <StepBody>
        <BackButton href="/auth" label="Back to sign in" />
        <IdentifierChip value={email} onEdit={() => router.push("/auth")} />
        <StepHeading id={`${id}-title`} title="Enter your password">
          Welcome back! Enter your password to continue.
        </StepHeading>
        <div className="flex flex-col gap-2">
          <label htmlFor={id} className="sr-only">
            Password
          </label>
          <PasswordInput
            ref={inputRef}
            id={id}
            autoFocus
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
          />
          {error && <FieldMessage id={`${id}-error`}>{error}</FieldMessage>}
          <div className="flex justify-end">
            <Link
              href="/auth/reset-password"
              className="rounded-sm text-base leading-6 font-semibold text-ink hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>
        <Button type="submit" disabled={!password} loading={submitting} fullWidth>
          Log In
        </Button>
      </StepBody>
    </form>
  );
}
