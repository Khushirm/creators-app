/**
 * Mock backend. Every call is async with realistic latency so the UI exercises
 * real loading / error paths; swapping this module for real HTTP calls would not
 * require changes in components.
 */
import { DEMO, MOCK_LATENCY_MS } from "./seed";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class ApiError extends Error {
  constructor(
    public readonly code: "INVALID_PASSWORD" | "INVALID_CODE" | "USERNAME_TAKEN" | "UPLOAD_FAILED",
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Accounts created during this browser session (kept in memory + mirrored by the auth store). */
const createdAccounts = new Map<string, string>();

export const authApi = {
  async lookupEmail(email: string): Promise<{ exists: boolean }> {
    await wait(MOCK_LATENCY_MS.normal);
    const e = normalizeEmail(email);
    return { exists: e === DEMO.existingEmail || createdAccounts.has(e) };
  },

  async signIn(email: string, password: string): Promise<{ email: string }> {
    await wait(MOCK_LATENCY_MS.normal);
    const e = normalizeEmail(email);
    const expected = e === DEMO.existingEmail ? DEMO.existingPassword : createdAccounts.get(e);
    if (!expected || expected !== password) {
      throw new ApiError("INVALID_PASSWORD", "Incorrect password. Try again or reset it.");
    }
    return { email: e };
  },

  async signUp(email: string, password: string): Promise<{ email: string }> {
    await wait(MOCK_LATENCY_MS.normal);
    const e = normalizeEmail(email);
    createdAccounts.set(e, password);
    return { email: e };
  },

  async requestPasswordReset(email: string): Promise<void> {
    void email;
    await wait(MOCK_LATENCY_MS.normal);
  },

  async sendOtp(phoneDigits: string): Promise<{ resendAfterSeconds: number }> {
    void phoneDigits;
    await wait(MOCK_LATENCY_MS.normal);
    return { resendAfterSeconds: 30 };
  },

  async verifyOtp(phoneDigits: string, code: string): Promise<{ phone: string }> {
    await wait(MOCK_LATENCY_MS.normal);
    if (code !== DEMO.otpCode) throw new ApiError("INVALID_CODE", "That code didn't match. Try again.");
    return { phone: phoneDigits };
  },
};

export const profileApi = {
  async isUsernameAvailable(username: string): Promise<boolean> {
    await wait(MOCK_LATENCY_MS.fast);
    return !isUsernameTaken(username);
  },

  async saveProfile<T>(profile: T): Promise<T> {
    await wait(MOCK_LATENCY_MS.normal);
    if (isUsernameTaken((profile as { username?: string }).username ?? "")) {
      throw new ApiError("USERNAME_TAKEN", "This username is already taken.");
    }
    return profile;
  },
};

export function isUsernameTaken(username: string): boolean {
  return (DEMO.takenUsernames as readonly string[]).includes(username.toLowerCase());
}

export const bookingsApi = {
  async saveAvailability<T>(availability: T): Promise<T> {
    await wait(MOCK_LATENCY_MS.slow);
    return availability;
  },
  async respondToRequest(): Promise<void> {
    await wait(MOCK_LATENCY_MS.fast);
  },
};
