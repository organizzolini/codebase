import { InputError } from "@conformetry/interface";
import { describe, expect, it } from "vitest";

import * as surface from "./index.js";
import {
  ALL_TEMPLATES_SELECTION,
  ConfigurationModule,
  ConfigurationService,
  missingDirectoryError,
  missingInputError,
} from "./index.js";

describe("conformetry-input index", () => {
  it("exports the configuration surface", () => {
    expect(ConfigurationModule).toBeDefined();
    expect(ConfigurationService).toBeDefined();
    expect(missingDirectoryError).toBeDefined();
    expect(missingInputError).toBeDefined();
    expect(ALL_TEMPLATES_SELECTION).toBeDefined();
  });

  it("publishes the facade and no other collaborator", () => {
    // Only the facade is public; the other collaborators are reached through it.
    expect(
      Object.entries(surface)
        .filter(([name]) => name.endsWith("Service") || name.endsWith("Module"))
        .map(([name]) => name),
    ).toStrictEqual(["ConfigurationModule", "ConfigurationService"]);
  });

  describe(missingDirectoryError, () => {
    it("names the generator and the flag to pass", () => {
      const error = missingDirectoryError({ generatorName: "widget" });

      expect(error).toBeInstanceOf(InputError);
      expect(error.message).toBe(
        "Generator widget cannot tell where to write its output. Pass --directory=<parent folder> (the folder the output is created inside).",
      );
    });

    it("still explains the flag when no generator is known", () => {
      expect(
        missingDirectoryError({ generatorName: undefined }).message,
      ).toMatch(
        /^This generator cannot tell where to write its output\. Pass --directory=/u,
      );
    });

    it("appends a remedy only one host has", () => {
      expect(
        missingDirectoryError({
          generatorName: "widget",
          hint: "Or declare a type input.",
        }).message,
      ).toMatch(/ Or declare a type input\.$/u);
    });
  });
});
