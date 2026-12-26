import { describe, expect, it } from "vitest";

import * as input from "./index.js";

describe("codependix-input index", () => {
  it("exports only input handling", () => {
    expect(Object.keys(input).toSorted()).toStrictEqual([
      "ConfigurationModule",
      "ConfigurationService",
      "RUN_MODE_SUBJECT",
      "codependixConfigurationSchema",
      "missingInputError",
    ]);
  });
});
