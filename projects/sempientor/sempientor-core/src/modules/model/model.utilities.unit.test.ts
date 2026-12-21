import { describe, expect, it } from "vitest";

import { isConfigurationFailure } from "./model.utilities";

describe(isConfigurationFailure, () => {
  it("is true for a missing OpenRouter variable", () => {
    expect(
      isConfigurationFailure(
        new TypeError('Configuration key "OPENROUTER_MODEL" does not exist'),
      ),
    ).toBe(true);
  });

  it("is false for any other failure", () => {
    expect(isConfigurationFailure(new Error("timeout"))).toBe(false);
    expect(
      isConfigurationFailure(new Error('Configuration key "OTHER" is missing')),
    ).toBe(false);
    expect(isConfigurationFailure("OPENROUTER_API_KEY")).toBe(false);
  });
});
