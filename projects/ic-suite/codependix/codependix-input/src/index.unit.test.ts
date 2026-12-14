import { describe, expect, it } from "vitest";

import * as input from "./index.js";

describe("codependix-input index", () => {
  it("exports only input handling", () => {
    expect(Object.keys(input).toSorted()).toStrictEqual([
      "CHECK_SEPARATOR",
      "ConfigurationModule",
      "ConfigurationService",
      "DEFAULT_EXPORT_TARGET",
      "DEFAULT_INCLUDE_GLOBS",
      "DEFAULT_MARKDOWN_PATH",
      "InputError",
      "RUN_MODE_CHOICES",
      "RUN_MODE_SUBJECT",
      "codependixConfigurationSchema",
      "codependixProjectConfigurationSchema",
      "missingInputError",
      "promptCancelledError",
    ]);
  });
});
