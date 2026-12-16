"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { FieldMessage } from "@/components/ui/field-message";
import { authApi } from "@/lib/mock/api";
import { isStrongPassword } from "@/lib/validation";
import { useAuthStore } from "@/stores/auth-store";

import { BackButton, IdentifierChip, PasswordInput, StepBody, StepHeading, useRequirePending } from "./auth-parts";

const REQUIREMENTS = "Use 8+ characters with a mix of letters, numbers & symbols.";
const WEAK = "Password must be 8+ characters and include a letter, a number, and a symbol.";

/** 3c — Continue with Email (New Account). */
export function CreatePasswordStep() {
  const router = useRouter();
  const email = useRequirePending("email");
  const signIn = useAuthStore((s) => s.signIn);
  const [password, setPassword] = useState("");
  const [showError, setShowError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const id = useId();

  const strong = isStrongPassword(password);
  const invalid = showError && !strong;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!password || submitting) return;
    if (!strong) {
      setShowError(true);
      return;
    }
    setSubmitting(true);
    await authApi.signUp(email, password);
    signIn("email", email, true);
    router.push("/onboarding/profile");
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby={`${id}-title`}>
      <StepBody>
        <BackButton href="/auth" label="Back to sign in" />
        <IdentifierChip value={email} onEdit={() => router.push("/auth")} />
        <StepHeading id={`${id}-title`} title="Create a password">
          You&apos;re creating a new Creators.app account.
        </StepHeading>
        <div className="flex flex-col gap-3">
          <label htmlFor={id} className="sr-only">
            New password
          </label>
          <PasswordInput
            id={id}
            autoFocus
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            invalid={invalid}
            aria-describedby={`${id}-hint`}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => password && setShowError(true)}
          />
          {invalid ? (
            <FieldMessage id={`${id}-hint`}>{WEAK}</FieldMessage>
          ) : (
            <FieldMessage id={`${id}-hint`} tone="hint">
              {REQUIREMENTS}
            </FieldMessage>
          )}
        </div>
        <Button type="submit" disabled={!password || invalid} loading={submitting} fullWidth>
          Create Account
        </Button>
      </StepBody>
    </form>
  );
}
