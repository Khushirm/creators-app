"use client";

import { DeviceMobileIcon, EnvelopeIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { FieldMessage } from "@/components/ui/field-message";
import { TextField } from "@/components/ui/text-field";
import { authApi } from "@/lib/mock/api";
import { formatIndianMobile, isValidEmail, isValidIndianMobile, phoneDigits } from "@/lib/validation";
import { useAuthStore } from "@/stores/auth-store";
import { AppleLogo, GoogleLogo } from "@/components/icons/brand-logos";

type Method = "email" | "phone";

/** 3a — Sign In or Sign Up (email at /auth, phone at /auth/phone). */
export function SignInEntry({ method }: { method: Method }) {
  const router = useRouter();
  const pendingEmail = useAuthStore((s) => s.pendingEmail);
  const pendingPhone = useAuthStore((s) => s.pendingPhone);
  const setPendingEmail = useAuthStore((s) => s.setPendingEmail);
  const setPendingPhone = useAuthStore((s) => s.setPendingPhone);
  const signIn = useAuthStore((s) => s.signIn);

  // null = untouched, so the field shows what the creator entered before ("Edit" / back arrow).
  const [emailDraft, setEmail] = useState<string | null>(null);
  const [phoneDraft, setPhone] = useState<string | null>(null);
  const email = emailDraft ?? pendingEmail ?? "";
  const phone = phoneDraft ?? (pendingPhone ? formatIndianMobile(pendingPhone) : "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "apple" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const errorId = `${fieldId}-error`;

  const switchMethod = (next: Method) => router.replace(next === "phone" ? "/auth/phone" : "/auth");

  const value = method === "email" ? email : phone;
  const canSubmit = method === "email" ? email.trim().length > 0 : phoneDigits(phone).length === 10;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit || submitting) return;

    if (method === "email") {
      const normalized = email.trim().toLowerCase();
      if (!isValidEmail(normalized)) {
        setError("Please enter a valid email address.");
        inputRef.current?.focus();
        return;
      }
      setSubmitting(true);
      try {
        const { exists } = await authApi.lookupEmail(normalized);
        setPendingEmail(normalized);
        router.push(exists ? "/auth/password" : "/auth/create-password");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!isValidIndianMobile(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      inputRef.current?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const digits = phoneDigits(phone);
      await authApi.sendOtp(digits);
      setPendingPhone(digits);
      router.push("/auth/verify");
    } finally {
      setSubmitting(false);
    }
  }

  async function onSocial(provider: "google" | "apple") {
    setSocialLoading(provider);
    // Simulated OAuth round-trip: social sign-ups land on profile completion.
    await new Promise((r) => setTimeout(r, 900));
    signIn("email", `${provider}-user@creators.app`, true);
    router.push("/onboarding/profile");
  }

  return (
    <div>
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex flex-col items-center gap-6 px-6 pt-10 pb-8 sm:px-12 sm:pt-12"
      >
        <Image
          src="/images/brand/brand-mark.png"
          alt=""
          width={72}
          height={72}
          priority
          className="size-[72px] rounded-full"
        />
        <div className="flex w-full flex-col gap-1 text-center">
          <h1 className="text-xl leading-7 font-semibold text-fg">Welcome to Creators.app</h1>
          <p className="text-base leading-6 text-fg-secondary">Please sign in or sign up below.</p>
        </div>

        <div className="flex w-full flex-col gap-6">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={fieldId} className="text-base leading-6 font-semibold text-fg">
              {method === "email" ? "Email" : "Mobile number"}
            </label>
            <button
              type="button"
              onClick={() => switchMethod(method === "email" ? "phone" : "email")}
              className="flex items-center gap-1.5 rounded-sm text-base leading-6 font-semibold text-fg-secondary transition-colors hover:text-ink"
            >
              {method === "email" ? (
                <DeviceMobileIcon className="size-4" aria-hidden="true" />
              ) : (
                <EnvelopeIcon className="size-4" aria-hidden="true" />
              )}
              {method === "email" ? "Use Mobile Number" : "Use Email"}
            </button>
          </div>

          <TextField
            ref={inputRef}
            id={fieldId}
            name={method}
            type={method === "email" ? "email" : "tel"}
            inputMode={method === "email" ? "email" : "tel"}
            autoComplete={method === "email" ? "email" : "tel-national"}
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            placeholder={method === "email" ? "you@email.com" : "+91 00000 00000"}
            value={value}
            invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => {
              setError(null);
              if (method === "email") setEmail(e.target.value);
              else setPhone(formatIndianMobile(e.target.value));
            }}
            className="text-fg-input"
          />
          {error && <FieldMessage id={errorId}>{error}</FieldMessage>}

          <Button type="submit" disabled={!canSubmit} loading={submitting} fullWidth>
            {method === "email" ? "Continue with Email" : "Send Code"}
          </Button>
        </div>
      </form>

      <div className="h-px bg-border-subtle" />

      {method === "email" && (
        <div className="flex flex-col gap-3 px-6 pt-8 pb-10 sm:px-12 sm:pb-12">
          <Button
            variant="social"
            size="lg"
            fullWidth
            loading={socialLoading === "google"}
            disabled={socialLoading !== null}
            onClick={() => onSocial("google")}
            className="gap-2.5"
          >
            <GoogleLogo className="size-5" aria-hidden="true" />
            Sign in with Google
          </Button>
          <Button
            variant="social"
            size="lg"
            fullWidth
            loading={socialLoading === "apple"}
            disabled={socialLoading !== null}
            onClick={() => onSocial("apple")}
            className="gap-2.5"
          >
            <AppleLogo className="size-5 text-black" aria-hidden="true" />
            Sign in with Apple
          </Button>
        </div>
      )}
    </div>
  );
}
