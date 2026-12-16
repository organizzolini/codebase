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
});
