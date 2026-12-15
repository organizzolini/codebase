import { describe, expect, it } from "vitest";

import {
  CALLIDESCOPE_OUTPUT_FORMATS,
  CHECK_NAMES,
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  ProjectConfigurationError,
  ProjectConfigurationFieldNotPermittedError,
  ProjectConfigurationIncompleteError,
  ProjectConfigurationMissingError,
  ProjectConfigurationPathMissingError,
  ProjectConfigurationPathRequiredError,
  ProjectTsconfigPathRequiredError,
  UnknownConfigurationFileTypeError,
} from "./callidescope-interface.constants";

describe("callidescope-interface constants", () => {
  it("names the formats a run prints", () => {
    expect(CALLIDESCOPE_OUTPUT_FORMATS).toStrictEqual([
      "markdown",
      "mermaid",
      "json",
    ]);
  });

  it("names the checks --check accepts", () => {
    expect(CHECK_NAMES).toStrictEqual([
      "breadth",
      "depth",
      "component-depth",
      "component-breadth",
      "dom-depth",
      "dom-breadth",
      "reports",
    ]);
  });

  it("raises each error with its subject in the message", () => {
    const errors: Error[] = [
      new UnknownConfigurationFileTypeError("a.txt"),
      new ConfigurationFileNotFoundError("a.ts"),
      new ConfigurationPathRequiredError("--config flag"),
      new ProjectConfigurationPathRequiredError("executor option"),
      new ProjectTsconfigPathRequiredError("plugin option"),
      new ProjectConfigurationPathMissingError("workspace.config.ts"),
      new ProjectConfigurationMissingError({
        filePath: "packages/a/callidescope.config.ts",
        project: "packages/a",
      }),
      new ProjectConfigurationIncompleteError({
        field: "write.mermaid",
        project: "packages/a",
      }),
      new ProjectConfigurationFieldNotPermittedError({
        field: "excludeFrom",
        permittedFields: "limits and exclude",
        project: "packages/a",
      }),
      new ProjectConfigurationError({
        cause: new Error("unreadable"),
        configurationPath: "packages/a/callidescope.config.ts",
        project: "packages/a",
      }),
    ];

    expect(errors.map((error) => error.name)).toStrictEqual([
      "UnknownConfigurationFileTypeError",
      "ConfigurationFileNotFoundError",
      "ConfigurationPathRequiredError",
      "ProjectConfigurationPathRequiredError",
      "ProjectTsconfigPathRequiredError",
      "ProjectConfigurationPathMissingError",
      "ProjectConfigurationMissingError",
      "ProjectConfigurationIncompleteError",
      "ProjectConfigurationFieldNotPermittedError",
      "ProjectConfigurationError",
    ]);
    expect(errors[2]?.message).toContain("--config flag");
    expect(errors[8]?.message).toContain("may set limits and exclude");
    expect(errors[9]?.message).toContain("unreadable");
    expect(errors[9]?.cause).toBeInstanceOf(Error);
  });

  it("explains a project error that has no cause message", () => {
    const error = new ProjectConfigurationError({
      cause: "boom",
      configurationPath: "a.ts",
      project: "packages/a",
    });

    expect(error.message).toContain("It could not be read");
  });
});
