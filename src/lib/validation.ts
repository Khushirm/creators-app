/**
 * Pure validation helpers shared by the auth and onboarding flows.
 * Kept framework-free so they are trivially unit-testable.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export interface PasswordCheck {
  length: boolean;
  letter: boolean;
  number: boolean;
  symbol: boolean;
}

export function checkPassword(value: string): PasswordCheck {
  return {
    length: value.length >= 8,
    letter: /[A-Za-z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-z0-9\s]/.test(value),
  };
}

export function isStrongPassword(value: string): boolean {
  const c = checkPassword(value);
  return c.length && c.letter && c.number && c.symbol;
}

/** Keeps only digits, dropping a leading 91 country code when a full number was pasted. */
export function phoneDigits(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
  return digits.slice(0, 10);
}

/** Indian mobile numbers: 10 digits starting with 6–9. */
export function isValidIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(phoneDigits(value));
}

/** Formats digits as the design shows them: "+91 98765 43210". */
export function formatIndianMobile(value: string): string {
  const d = phoneDigits(value);
  if (!d) return "";
  return d.length <= 5 ? `+91 ${d}` : `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

/** Usernames become part of the creator URL (creators.app/<username>). */
export function sanitizeUsername(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 30);
}

export function isValidUsername(value: string): boolean {
  return /^[a-z0-9](?:[a-z0-9._]{1,28}[a-z0-9])?$/.test(value) && value.length >= 3 && !/[._]{2}/.test(value);
}

/** Suggestions in the order the design shows them: first.last, first_l, itsfirst. */
export function suggestUsernames(first: string, last: string, taken: (u: string) => boolean): string[] {
  const f = sanitizeUsername(first) || "creator";
  const l = sanitizeUsername(last);
  const candidates = [
    l ? `${f}.${l}` : `${f}.official`,
    l ? `${f}_${l[0]}` : `${f}_1`,
    `its${f}`,
    `${f}${l}`,
    `the.${f}`,
  ];
  return [...new Set(candidates)].filter((c) => isValidUsername(c) && !taken(c)).slice(0, 3);
}

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_TYPES = ["image/png", "image/jpeg"] as const;

export type AvatarFileError = "type" | "size";

export function validateAvatarFile(file: Pick<File, "type" | "size">): AvatarFileError | null {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) return "type";
  if (file.size > AVATAR_MAX_BYTES) return "size";
  return null;
}
