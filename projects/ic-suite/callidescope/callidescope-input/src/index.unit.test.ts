import { describe, expect, it } from "vitest";

import * as input from "./index.js";

describe("callidescope-input index", () => {
  it("exports only input handling", () => {
    expect(Object.keys(input).toSorted()).toStrictEqual([
      "ConfigurationModule",
      "ConfigurationService",
      "DEFAULT_EXCLUDE_GLOBS",
      "DEFAULT_MAXIMUM_DEPTH",
      "DEFAULT_OUTPUT_FORMAT",
      "DEFAULT_PREVIEW_COUNT",
      "DEFAULT_RUN_HEADING",
      "DESTINATION_FLAG_NAMES",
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
