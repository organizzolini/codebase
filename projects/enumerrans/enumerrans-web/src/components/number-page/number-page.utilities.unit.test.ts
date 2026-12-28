import { describe, expect, it } from "vitest";

import { toNumberValue } from "./number-page.utilities";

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
});
