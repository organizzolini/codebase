import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("@codependix/interface", () => {
  it("exports what a user meets, plus the service module components", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual([
      "CHECK_BOUNDARIES",
      "CHECK_NAMES",
      "CHECK_REPORTS",
      "CODEPENDIX_EXPORT_TARGETS",
      "CODEPENDIX_GRAPH_TYPES",
      "CodependixInterfaceModule",
      "CodependixInterfaceService",
      "ConfigurationFileNotFoundError",
      "ConfigurationPathRequiredError",
      "InputError",
      "ProjectConfigurationPathRequiredError",
      "ProjectTsconfigPathRequiredError",
      "UnknownConfigurationFileTypeError",
    ]);
  });

  it("raises each error with its subject in the message", () => {
    const errors: Error[] = [
      new core.UnknownConfigurationFileTypeError("a.txt"),
      new core.ConfigurationFileNotFoundError("a.ts"),
      new core.ConfigurationPathRequiredError("--config flag"),
      new core.InputError("--check needs a value."),
      new core.ProjectConfigurationPathRequiredError("executor option"),
      new core.ProjectTsconfigPathRequiredError("plugin option"),
    ];

    expect(errors.map((error) => error.name)).toStrictEqual([
      "UnknownConfigurationFileTypeError",
      "ConfigurationFileNotFoundError",
      "ConfigurationPathRequiredError",
      "InputError",
      "ProjectConfigurationPathRequiredError",
      "ProjectTsconfigPathRequiredError",
    ]);
    expect(errors[2]?.message).toContain("--config flag");
    expect(errors[3]?.message).toBe("--check needs a value.");
  });
});
