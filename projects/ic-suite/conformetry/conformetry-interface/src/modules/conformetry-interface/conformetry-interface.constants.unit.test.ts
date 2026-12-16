import { describe, expect, it } from "vitest";

import {
  ConfigurationPathRequiredError,
  InputError,
  MissingTemplateError,
  UnknownConfigurationFileTypeError,
} from "./conformetry-interface.constants";

describe("conformetry-interface constants", () => {
  it("names the surface that lacked a configuration path", () => {
    const error = new ConfigurationPathRequiredError("--config");

    expect(error.name).toBe("ConfigurationPathRequiredError");
    expect(error.surface).toBe("--config");
    expect(error.message).toContain("--config is missing or blank");
  });

  it("carries the command line complaint", () => {
    const error = new InputError("bad flag");

    expect(error.name).toBe("InputError");
    expect(error.message).toBe("bad flag");
  });

  it("names the unsupported configuration file", () => {
    const error = new UnknownConfigurationFileTypeError("a.toml");

    expect(error.name).toBe("UnknownConfigurationFileTypeError");
    expect(error.message).toBe("Unsupported configuration file type: a.toml");
  });

  it("names the generator and the template folder that is gone", () => {
    const error = new MissingTemplateError({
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
