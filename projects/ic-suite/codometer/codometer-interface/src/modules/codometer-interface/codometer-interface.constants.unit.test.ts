import { describe, expect, it } from "vitest";

import { ConfigurationPathRequiredError } from "./codometer-interface.constants";

describe("codometer-interface constants", () => {
  it("names the surface that failed to supply a configuration path", () => {
    const error = new ConfigurationPathRequiredError("--config flag");

    expect(error.name).toBe("ConfigurationPathRequiredError");
    expect(error.message).toContain("--config flag is required");
  });
});
