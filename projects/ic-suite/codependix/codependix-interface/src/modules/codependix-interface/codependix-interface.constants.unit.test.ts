import { describe, expect, it } from "vitest";

import {
  CHECK_NAMES,
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  InputError,
  ProjectConfigurationPathRequiredError,
  ProjectTsconfigPathRequiredError,
  UnknownConfigurationFileTypeError,
} from "./codependix-interface.constants";

describe("codependix-interface constants", () => {
  it("names the checks --check accepts", () => {
    expect(CHECK_NAMES).toStrictEqual(["boundaries", "reports"]);
  });

  it("raises each error with its subject in the message", () => {
    const errors: Error[] = [
      new UnknownConfigurationFileTypeError("a.txt"),
      new ConfigurationFileNotFoundError("a.ts"),
      new ConfigurationPathRequiredError("--config flag"),
      new InputError("--check needs a value."),
      new ProjectConfigurationPathRequiredError("executor option"),
      new ProjectTsconfigPathRequiredError("plugin option"),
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
