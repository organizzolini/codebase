import { ConfigurationPathRequiredError } from "@coinagerie/interface";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "./options.service";

/** A configuration path, as a registration writes it. */
const PATH = "coinagerie.config.ts";

describe(OptionsService, () => {
  let service: OptionsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(OptionsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(OptionsService);

    expect(instance).toBeInstanceOf(OptionsService);
  });

  describe("resolvePluginOptions", () => {
    it("reads every option a registration gives", () => {
      expect.hasAssertions();

      expect(
        service.resolvePluginOptions({
          compareTargetName: "drift",
          configurationPath: "tools/coinagerie.config.ts",
          inputs: ["{workspaceRoot}/GLOSSARY.md"],
          measureTargetName: "glossary",
          projectConfigurationPath: "configuration/coinagerie.config.ts",
        }),
      ).toStrictEqual({
        compareTargetName: "drift",
        configurationPath: "tools/coinagerie.config.ts",
        inputs: ["{workspaceRoot}/GLOSSARY.md"],
        measureTargetName: "glossary",
        projectConfigurationPath: "configuration/coinagerie.config.ts",
      });
    });

    it.each([
      ["nothing", undefined],
      ["null", null],
      ["a string", "coinagerie"],
      ["an empty object", {}],
      ["a non-string path", { projectConfigurationPath: 7 }],
      ["a blank path", { projectConfigurationPath: "  " }],
    ])(
      "refuses to guess the configuration path given %s",
      (_description, options) => {
        expect.hasAssertions();
        expect(() => service.resolvePluginOptions(options)).toThrow(
          ConfigurationPathRequiredError,
        );
        expect(() => service.resolvePluginOptions(options)).toThrow(
          "projectConfigurationPath is required",
        );
      },
    );

    it.each([
      ["non-string names", { measureTargetName: 7 }],
      ["blank names", { measureTargetName: "  " }],
    ])("falls back to the default names given %s", (_description, options) => {
      expect.hasAssertions();
      // A typo in a name must not stop the project graph being built.
      expect(
        service.resolvePluginOptions({
          ...options,
          projectConfigurationPath: PATH,
        }),
      ).toStrictEqual({
        compareTargetName: "coinagerie-compare",
        configurationPath: undefined,
        inputs: [],
        measureTargetName: "coinagerie-measure",
        projectConfigurationPath: PATH,
      });
    });

    it("overrides one option without disturbing the others", () => {
      expect.hasAssertions();

      expect(
        service.resolvePluginOptions({
          measureTargetName: "glossary",
          projectConfigurationPath: PATH,
        }),
      ).toStrictEqual({
        compareTargetName: "coinagerie-compare",
        configurationPath: undefined,
        inputs: [],
        measureTargetName: "glossary",
        projectConfigurationPath: PATH,
      });
    });

    it("refuses the renamed target name option, naming the new one", () => {
      expect.hasAssertions();
      expect(() =>
        service.resolvePluginOptions({
          checkTargetName: "glossary",
          projectConfigurationPath: PATH,
        }),
      ).toThrow(
        'The "checkTargetName" option was renamed to "measureTargetName" in @coinagerie/nx.',
      );
    });

    it.each([
      ["a command", "pnpm exec coinagerie"],
      ["a blank command", ""],
    ])("refuses a registration that still sets %s", (_description, command) => {
      expect.hasAssertions();
      expect(() =>
        service.resolvePluginOptions({
          command,
          projectConfigurationPath: PATH,
        }),
      ).toThrow(
        'The "command" option was removed in 0.1.0: @coinagerie/nx now runs coinagerie in-process.',
      );
    });

    it.each([
      ["a list", ["a", "b"], ["a", "b"]],
      ["untrimmed and blank entries", [" a ", "", "  "], ["a"]],
      ["non-string entries", ["a", 7, null], ["a"]],
      [
        "input objects, which pass through",
        ["a", { externalDependencies: ["@coinagerie/core"] }, [1]],
        ["a", { externalDependencies: ["@coinagerie/core"] }],
      ],
      ["a bare string", "a", []],
      ["nothing", undefined, []],
    ])(
      "reads the declared inputs from %s",
      (_description, inputs, expected) => {
        expect.hasAssertions();
        expect(
          service.resolvePluginOptions({
            inputs,
            projectConfigurationPath: PATH,
          }).inputs,
        ).toStrictEqual(expected);
      },
    );
  });
});
