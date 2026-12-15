import { describe, expect, it } from "vitest";

import * as input from "./index.js";

describe("callidescope-input index", () => {
  it("exports only input handling", () => {
    expect(Object.keys(input).toSorted()).toStrictEqual([
      "CHECK_SEPARATOR",
      "ConfigurationModule",
      "ConfigurationService",
      "DEFAULT_ENTRY_POINT_DECORATORS",
      "DEFAULT_EXCLUDE_GLOBS",
      "DEFAULT_JSON_INDENTATION",
      "DEFAULT_MARKDOWN_END_MARKER",
      "DEFAULT_MARKDOWN_START_MARKER",
      "DEFAULT_MAXIMUM_DEPTH",
      "DEFAULT_OUTPUT_FORMAT",
      "DEFAULT_PREVIEW_COUNT",
      "DEFAULT_PROJECT_README_HEADING",
      "DEFAULT_RUN_HEADING",
      "DESTINATION_FLAG_NAMES",
      "InputError",
      "SUPPORTED_CONFIGURATION_EXTENSIONS",
      "callidescopeConfigurationSchema",
      "flagResolutionError",
      "missingInputError",
      "promptCancelledError",
    ]);
  });

  it("publishes one service and one module, and no other collaborator", () => {
    // The layer's whole contract. `ConfigurationFileService`,
    // `ProjectConfigurationService`, `RunPlanService`, `FlagResolutionService`
    // and `InputService` are all still here, each its own class in its own
    // file; they are simply reached through the facade, so a consumer injects
    // one thing from this package rather than five.
    expect(
      Object.entries(input)
        .filter(([name]) => name.endsWith("Service") || name.endsWith("Module"))
        .map(([name]) => name),
    ).toStrictEqual(["ConfigurationModule", "ConfigurationService"]);
  });
});
