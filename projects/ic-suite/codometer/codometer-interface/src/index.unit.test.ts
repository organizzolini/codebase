import { describe, expect, it } from "vitest";

import * as core from "./index";
import {
  ConfigurationFileNotFoundError,
  InvalidConfigurationError,
  InvalidLimitValueError,
  UnknownConfigurationFileTypeError,
} from "./index";

describe("codometer-interface index", () => {
  it("exports the expected components and errors", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "CHECK_LIMITS",
        "CHECK_NAMES",
        "CHECK_REPORTS",
        "CHECK_SEPARATOR",
        "CHECK_WEIGH",
        "CODOMETER_ANALYSES",
        "CODOMETER_CHANGE_KINDS",
        "CODOMETER_COMMENT_LANGUAGES",
        "CODOMETER_COMPRESSIONS",
        "CODOMETER_FORMATS",
        "CODOMETER_SEVERITIES",
        "CODOMETER_STATISTIC_GROUPS",
        "CODOMETER_SYMBOL_KINDS",
        "CODOMETER_SYMBOL_MODIFIERS",
        "CodometerInterfaceModule",
        "CodometerInterfaceService",
        "ConfigurationFileNotFoundError",
        "ConfigurationPathRequiredError",
        "DEFAULT_JSON_INDENTATION",
        "DEFAULT_MARKDOWN_END_MARKER",
        "DEFAULT_MARKDOWN_START_MARKER",
        "EMPTY_CODE_STATISTICS_RESULT",
        "FORMAT_MARKDOWN",
        "FORMAT_NAMES",
        "InvalidConfigurationError",
        "InvalidLimitValueError",
        "REPORT_FAILURE_KINDS",
        "UnknownConfigurationFileTypeError",
      ].toSorted(),
    );
  });

  it("names the file a configuration was looked for in", () => {
    const error = new ConfigurationFileNotFoundError(
      "/repo/codometer.config.ts",
    );

    expect(error.name).toBe("ConfigurationFileNotFoundError");
    expect(error.message).toContain("/repo/codometer.config.ts");
  });

  it("names the extension a configuration cannot be read from", () => {
    const error = new UnknownConfigurationFileTypeError(
      "/repo/codometer.config.yaml",
    );

    expect(error.name).toBe("UnknownConfigurationFileTypeError");
    expect(error.message).toContain("/repo/codometer.config.yaml");
  });

  it("carries the schema issues a configuration was refused for", () => {
    const error = new InvalidConfigurationError("format: required");

    expect(error.name).toBe("InvalidConfigurationError");
    expect(error.message).toContain("format: required");
    expect(error.issues).toBe("format: required");
    expect(error.cause).toBeUndefined();
  });

  it("names the configuration file it could not read, keeping why", () => {
    const cause = new SyntaxError("Unexpected token");
    const error = new InvalidConfigurationError("Unexpected token", {
      cause,
      path: "/repo/codometer.config.json",
    });

    expect(error.message).toBe(
      'Cannot read the codometer configuration "/repo/codometer.config.json".\nUnexpected token',
    );
    expect(error.cause).toBe(cause);
  });

  it("names the limit whose value could not be read", () => {
    const error = new InvalidLimitValueError("repository.size", "8 K");

    expect(error.name).toBe("InvalidLimitValueError");
    expect(error.message).toContain("repository.size");
    expect(error.message).toContain("8 K");
  });

  it("names the surface that failed to supply a configuration path", () => {
    const error = new core.ConfigurationPathRequiredError("--config flag");

    expect(error.name).toBe("ConfigurationPathRequiredError");
    expect(error.message).toContain("--config flag is required");
  });
});
