import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("@conformetry/interface", () => {
  it("exports the service module components", () => {
    expect(Object.keys(core)).toStrictEqual([
      "ConfigurationPathRequiredError",
      "DEFAULT_ERROR_WEIGHT",
      "InputError",
      "MissingTemplateError",
      "PERFECT_SCORE",
      "UnknownConfigurationFileTypeError",
      "ConformetryInterfaceModule",
      "ConformetryInterfaceService",
    ]);
  });

  it("names the surface that lacked a configuration path", () => {
    const error = new core.ConfigurationPathRequiredError("--config");

    expect(error.name).toBe("ConfigurationPathRequiredError");
    expect(error.surface).toBe("--config");
    expect(error.message).toContain("--config is missing or blank");
  });

  it("carries the command line complaint", () => {
    const error = new core.InputError("bad flag");

    expect(error.name).toBe("InputError");
    expect(error.message).toBe("bad flag");
  });

  it("names the unsupported configuration file", () => {
    const error = new core.UnknownConfigurationFileTypeError("a.toml");

    expect(error.name).toBe("UnknownConfigurationFileTypeError");
    expect(error.message).toBe("Unsupported configuration file type: a.toml");
  });

  it("names the generator and the template folder that is gone", () => {
    const error = new core.MissingTemplateError({
      generatorName: "widget",
      templatePath: "templates/widget",
    });

    expect(error.name).toBe("MissingTemplateError");
    expect(error.generatorName).toBe("widget");
    expect(error.templatePath).toBe("templates/widget");
    expect(error.message).toBe(
      "Generator widget names a template at templates/widget, which does not exist.",
    );
  });
});
