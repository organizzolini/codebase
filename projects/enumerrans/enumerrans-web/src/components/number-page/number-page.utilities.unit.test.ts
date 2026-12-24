import { describe, expect, it } from "vitest";

import { isStoredNumber, toNumberValue } from "./number-page.utilities";

describe("number-page utilities", () => {
  it("reads the numbers the explorer serves", () => {
    expect(toNumberValue("1")).toBe(1);
    expect(toNumberValue("12")).toBe(12);
    expect(toNumberValue("1000000")).toBe(1_000_000);
  });

  it("names no number for anything else", () => {
    for (const parameter of ["0", "-5", "1000001", "1.5", "abc", "012", ""]) {
      expect(toNumberValue(parameter)).toBeUndefined();
    }
  });

  it("holds the whole integers from 1 to 1000000", () => {
    expect(isStoredNumber(1)).toBe(true);
    expect(isStoredNumber(1_000_000)).toBe(true);
    expect(isStoredNumber(0)).toBe(false);
    expect(isStoredNumber(1_000_001)).toBe(false);
    expect(isStoredNumber(1.5)).toBe(false);
  });
});
