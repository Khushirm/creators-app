import { describe, expect, it } from "vitest";

import {
  checkPassword,
  formatIndianMobile,
  isStrongPassword,
  isValidEmail,
  isValidIndianMobile,
  isValidUsername,
  phoneDigits,
  sanitizeUsername,
  suggestUsernames,
  validateAvatarFile,
} from "./validation";

describe("email", () => {
  it.each(["aanya@example.com", "  a.b+tag@mail.co.in  "])("accepts %s", (v) => expect(isValidEmail(v)).toBe(true));
  it.each(["", "aanya", "aanya@", "aanya@example", "a b@example.com"])("rejects %j", (v) =>
    expect(isValidEmail(v)).toBe(false),
  );
});

describe("password", () => {
  it("reports each requirement", () => {
    expect(checkPassword("abc")).toEqual({ length: false, letter: true, number: false, symbol: false });
    expect(checkPassword("Creator@2026")).toEqual({ length: true, letter: true, number: true, symbol: true });
  });

  it("needs every requirement to be strong", () => {
    expect(isStrongPassword("Creator@2026")).toBe(true);
    expect(isStrongPassword("Creator2026")).toBe(false);
    expect(isStrongPassword("C@1")).toBe(false);
  });
});

describe("Indian mobile numbers", () => {
  it("strips formatting and a pasted +91 prefix", () => {
    expect(phoneDigits("+91 98765-43210")).toBe("9876543210");
    expect(phoneDigits("919876543210")).toBe("9876543210");
  });

  it("validates the 6–9 leading digit", () => {
    expect(isValidIndianMobile("98765 43210")).toBe(true);
    expect(isValidIndianMobile("58765 43210")).toBe(false);
    expect(isValidIndianMobile("98765")).toBe(false);
  });

  it("formats as the design shows", () => {
    expect(formatIndianMobile("9876543210")).toBe("+91 98765 43210");
    expect(formatIndianMobile("987")).toBe("+91 987");
    expect(formatIndianMobile("")).toBe("");
  });
});

describe("usernames", () => {
  it("sanitizes to URL-safe characters", () => {
    expect(sanitizeUsername("Aanya Kapoor!")).toBe("aanyakapoor");
  });

  it.each(["aanya", "aanya.kapoor", "a_k9"])("accepts %s", (v) => expect(isValidUsername(v)).toBe(true));
  it.each(["ab", ".aanya", "aanya.", "aanya..k", "Aanya"])("rejects %s", (v) => expect(isValidUsername(v)).toBe(false));

  it("suggests available names in the design's order", () => {
    expect(suggestUsernames("Aanya", "Kapoor", () => false)).toEqual(["aanya.kapoor", "aanya_k", "itsaanya"]);
    expect(suggestUsernames("Aanya", "Kapoor", (u) => u === "aanya.kapoor")).toEqual([
      "aanya_k",
      "itsaanya",
      "aanyakapoor",
    ]);
  });
});

describe("avatar files", () => {
  it("accepts PNG/JPEG up to 5 MB", () => {
    expect(validateAvatarFile({ type: "image/png", size: 1024 })).toBeNull();
    expect(validateAvatarFile({ type: "image/jpeg", size: 5 * 1024 * 1024 })).toBeNull();
  });

  it("rejects other types and oversize files", () => {
    expect(validateAvatarFile({ type: "image/gif", size: 1024 })).toBe("type");
    expect(validateAvatarFile({ type: "image/png", size: 5 * 1024 * 1024 + 1 })).toBe("size");
  });
});
