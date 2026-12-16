"use client";

import { PlusIcon, UserIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { FieldMessage } from "@/components/ui/field-message";
import { Spinner } from "@/components/ui/spinner";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/cn";
import { ApiError, isUsernameTaken, profileApi } from "@/lib/mock/api";
import {
  AVATAR_TYPES,
  isValidUsername,
  sanitizeUsername,
  suggestUsernames,
  validateAvatarFile,
} from "@/lib/validation";
import { useAuthStore } from "@/stores/auth-store";

import { readFileAsDataUrl } from "./crop-image";
import { CropPhotoDialog } from "./crop-photo-dialog";

type PhotoError = "required" | "size" | "type";

const PHOTO_ERRORS: Record<PhotoError, string> = {
  required: "A profile photo is required",
  size: "This file is too large. Please use a PNG or JPG under 5MB.",
  type: "This file type isn’t supported. Please use a PNG or JPG under 5MB.",
};

type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid";

/** 3f — Profile Completion (Creator), with all of its upload and username states. */
export function ProfileForm() {
  const router = useRouter();
  const saved = useAuthStore((s) => s.profile);
  const saveProfile = useAuthStore((s) => s.saveProfile);
  const id = useId();

  const [firstName, setFirstName] = useState(saved?.firstName ?? "");
  const [lastName, setLastName] = useState(saved?.lastName ?? "");
  const [username, setUsername] = useState(saved?.username ?? "");
  const [avatar, setAvatar] = useState(saved?.avatar ?? "");
  const [photoError, setPhotoError] = useState<PhotoError | null>(null);
  const [usernameCheck, setUsernameCheck] = useState<{ username: string; available: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [cropSource, setCropSource] = useState<string | null>(null);
  const [uploadFailed, setUploadFailed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);

  // Debounced availability check while typing (the design shows the error inline with suggestions).
  const usernameStatus: UsernameStatus = !username
    ? "idle"
    : !isValidUsername(username)
      ? "invalid"
      : usernameCheck?.username === username
        ? usernameCheck.available
          ? "available"
          : "taken"
        : "checking";

  useEffect(() => {
    if (!isValidUsername(username)) return;
    let cancelled = false;
    const t = window.setTimeout(async () => {
      const available = await profileApi.isUsernameAvailable(username);
      if (!cancelled) setUsernameCheck({ username, available });
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [username]);

  const filled = firstName.trim() !== "" && lastName.trim() !== "" && username !== "";
  const usernameOk = usernameStatus === "available";
  const complete = filled && Boolean(avatar) && usernameOk;
  const blockedByPhoto = photoError !== null && !avatar;

  const suggestions =
    usernameStatus === "taken" ? suggestUsernames(firstName || username, lastName, isUsernameTaken) : [];

  function pickFile() {
    fileRef.current?.click();
  }

  async function acceptFile(file: File | undefined) {
    if (!file) return;
    const problem = validateAvatarFile(file);
    if (problem) {
      setPhotoError(problem);
      return;
    }
    setPhotoError(null);
    setUploadFailed(false);
    try {
      setCropSource(await readFileAsDataUrl(file));
    } catch {
      setUploadFailed(true);
    }
  }

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    void acceptFile(e.target.files?.[0]);
    e.target.value = ""; // allow re-picking the same file
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    void acceptFile(e.dataTransfer.files?.[0]);
  }

  function closeCrop() {
    setCropSource(null);
    setUploadFailed(false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!filled || submitting) return;
    if (!avatar) {
      setPhotoError("required");
      return;
    }
    if (!usernameOk) {
      usernameRef.current?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const profile = { firstName: firstName.trim(), lastName: lastName.trim(), username, avatar };
      await profileApi.saveProfile(profile);
      saveProfile(profile);
      router.push("/onboarding/website");
    } catch (err) {
      if (err instanceof ApiError && err.code === "USERNAME_TAKEN") setUsernameCheck({ username, available: false });
      setSubmitting(false);
    }
  }

  const usernameError =
    usernameStatus === "taken"
      ? "This username is already taken."
      : usernameStatus === "invalid" && username.length >= 3
        ? "Use 3–30 letters, numbers, dots or underscores."
        : null;

  return (
    <main className="relative w-full max-w-[440px] rounded-3xl border border-border bg-surface px-6 py-10 font-inter shadow-[0_4px_16px_0_rgb(0_0_0/0.06)] sm:px-10 sm:py-12">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6" aria-labelledby={`${id}-title`}>
        <div className="flex flex-col gap-6 text-center">
          <h1 id={`${id}-title`} className="text-[28px] leading-[33.9px] font-bold text-fg">
            Complete your profile
          </h1>
          <p className="text-sm leading-[16.9px] text-fg-secondary">This is how fans will see you.</p>
        </div>

        {/* Avatar */}
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={pickFile}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            aria-label={avatar ? "Profile photo. Choose a different photo" : "Upload a profile photo"}
            aria-describedby={photoError ? `${id}-photo-error` : undefined}
            className={cn(
              "group relative size-[90px] rounded-full transition-transform focus-visible:outline-offset-4 active:scale-[0.98]",
              dragging && "scale-105",
            )}
          >
            <span
              className={cn(
                "flex size-full items-center justify-center overflow-hidden rounded-full bg-[#d9d9d9] transition-shadow",
                (photoError && !avatar) || photoError === "size" || photoError === "type"
                  ? "ring-2 ring-[#e5484d]"
                  : "group-hover:ring-2 group-hover:ring-border",
                dragging && "ring-2 ring-ink",
              )}
            >
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element -- local data URL from the cropper
                <img src={avatar} alt="" className="size-full object-cover" />
              ) : (
                <UserIcon className="size-10 text-[#808080]" aria-hidden="true" />
              )}
            </span>
            {!avatar && (
              <span className="absolute right-0 bottom-0 flex size-[22px] items-center justify-center rounded-full border-2 border-white bg-fg text-white">
                <PlusIcon weight="bold" className="size-2.5" aria-hidden="true" />
              </span>
            )}
          </button>
          {avatar && (
            <button
              type="button"
              onClick={pickFile}
              className="rounded-sm text-[13px] leading-[15.7px] font-medium text-fg-secondary underline underline-offset-2 hover:text-ink"
            >
              Replace Photo
            </button>
          )}
          {photoError && (
            <p
              id={`${id}-photo-error`}
              role="alert"
              className="flex animate-fade-in items-center gap-1.5 text-center text-xs leading-[14.5px] text-[#9c2226]"
            >
              <WarningIcon className="size-3.5 shrink-0" aria-hidden="true" />
              {PHOTO_ERRORS[photoError]}
            </p>
          )}
          <input
            ref={fileRef}
            type="file"
            accept={AVATAR_TYPES.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={onFileChange}
          />
        </div>

        {/* Names */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="First Name" htmlFor={`${id}-first`}>
            <TextField
              id={`${id}-first`}
              font="inter"
              autoComplete="given-name"
              placeholder="First name"
              value={firstName}
              maxLength={40}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </Field>
          <Field label="Last Name" htmlFor={`${id}-last`}>
            <TextField
              id={`${id}-last`}
              font="inter"
              autoComplete="family-name"
              placeholder="Last name"
              value={lastName}
              maxLength={40}
              onChange={(e) => setLastName(e.target.value)}
            />
          </Field>
        </div>

        {/* Username */}
        <div className="flex flex-col gap-2">
          <Field label="Username" htmlFor={`${id}-username`}>
            <TextField
              ref={usernameRef}
              id={`${id}-username`}
              font="inter"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Choose a username"
              value={username}
              invalid={Boolean(usernameError)}
              aria-describedby={`${id}-url${usernameError ? ` ${id}-username-error` : ""}`}
              onChange={(e) => setUsername(sanitizeUsername(e.target.value))}
              trailing={
                usernameStatus === "checking" ? (
                  <Spinner className="size-4 text-fg-tertiary" aria-label="Checking availability" />
                ) : undefined
              }
            />
          </Field>
          {usernameError && <FieldMessage id={`${id}-username-error`}>{usernameError}</FieldMessage>}
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs leading-[14.5px]">
              <span className="text-fg-tertiary">Try:</span>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setUsername(s)}
                  className="rounded-full bg-[#f2f2f5] px-2.5 py-1 text-fg transition-colors hover:bg-border"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <p id={`${id}-url`} className="text-center text-xs leading-[14.5px] text-fg-tertiary">
          creators.app/{username || "username"}
        </p>

        <Button
          type="submit"
          variant={complete ? "accent" : "primary"}
          disabled={!filled || blockedByPhoto}
          loading={submitting}
          fullWidth
          className={cn("font-inter font-medium", blockedByPhoto && "disabled:bg-[#8a8a94] disabled:text-white")}
        >
          Continue
        </Button>
      </form>

      <CropPhotoDialog
        source={cropSource}
        failed={uploadFailed}
        onCancel={closeCrop}
        onRetry={() => {
          closeCrop();
          pickFile();
        }}
        onDecodeError={() => {
          setCropSource(null);
          setUploadFailed(true);
        }}
        onSave={(dataUrl) => {
          setAvatar(dataUrl);
          setPhotoError(null);
          closeCrop();
        }}
      />
    </main>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] leading-[15.7px] font-medium text-fg-secondary">
        {label}
      </label>
      {children}
    </div>
  );
}
