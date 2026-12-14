import { describe, expect, it } from "vitest";

import * as input from "./index.js";

describe("codometer-input index", () => {
  it("exports only what loading a configuration needs", () => {
    expect(Object.keys(input).toSorted()).toStrictEqual(
      [
        "codometerConfigurationSchema",
        "ConfigurationModule",
        "ConfigurationService",
        "DEFAULT_CODEBASE_INPUT",
        "DEFAULT_CUSTOM_STATISTIC_COLORS",
        "DEFAULT_CUSTOM_STATISTIC_GROUP",
        "DEFAULT_EXCLUDE_GLOBS",
        "DEFAULT_INPUT_COMPRESSION",
        "DEFAULT_INPUT_DIRECTORY",
        "DEFAULT_INPUT_NAME",
        "DEFAULT_JSON_INDENTATION",
        "DEFAULT_LIMIT_SEVERITY",
        "DEFAULT_MARKDOWN_END_MARKER",
        "DEFAULT_MARKDOWN_START_MARKER",
        "DEFAULT_PYTHON_COMMAND",
        "MISSING_FORMAT_MESSAGE",
        "REPOSITORY_ROOT_MARKERS",
      ].toSorted(),
    );
  });
});
