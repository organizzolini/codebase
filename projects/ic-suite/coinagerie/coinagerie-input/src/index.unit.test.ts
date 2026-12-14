import { describe, expect, it } from "vitest";

import * as configuration from "./index";

describe("coinagerie-input index", () => {
  it("exports the configuration module, its service, and its defaults", () => {
    expect(Object.keys(configuration).toSorted()).toStrictEqual(
      [
        "ConfigurationModule",
        "ConfigurationPathRequiredError",
        "ConfigurationService",
        "DEFAULT_INCLUDE",
      ].toSorted(),
    );
  });
});
