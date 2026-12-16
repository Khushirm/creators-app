/**
 * Demo data for the mock backend. These are test values for this prototype only —
 * there is no real authentication service behind the app.
 */
export const DEMO = {
  /** An account that already exists → "Enter your password" step. Any other email signs up. */
  existingEmail: "aanya@example.com",
  existingPassword: "Creator@2026",
  /** The SMS code the mock backend "sends" to any phone number. */
  otpCode: "482916",
  /** Usernames that are already claimed → "This username is already taken." */
  takenUsernames: ["aanya", "maya", "creators", "admin", "support"],
} as const;

/** Simulated network latency so loading states are visible and realistic. */
export const MOCK_LATENCY_MS = { fast: 450, normal: 750, slow: 1200 } as const;
