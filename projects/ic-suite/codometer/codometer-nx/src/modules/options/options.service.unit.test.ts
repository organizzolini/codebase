import { ConfigurationPathRequiredError } from "@codometer/interface";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "./options.service";

/** A configuration path, as a registration writes it. */
const PATH = "codometer.config.ts";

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
          buildTargetName: "compile",
          compareTargetName: "diff",
          configurationPath: "codometer.workspace.ts",
          inputs: ["{workspaceRoot}/a.json"],
          measureBuildTargetName: "heavy",
          measureTargetName: "fast",
          projectConfigurationPath: "configuration/codometer.config.ts",
          sourceInput: "source",
        }),
      ).toStrictEqual({
        buildTargetName: "compile",
        compareTargetName: "diff",
        configurationPath: "codometer.workspace.ts",
        inputs: ["{workspaceRoot}/a.json"],
        measureBuildTargetName: "heavy",
        measureTargetName: "fast",
        projectConfigurationPath: "configuration/codometer.config.ts",
        sourceInput: "source",
      });
    });

    it.each([
      ["nothing", undefined],
      ["null", null],
      ["a string", "codometer"],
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
      [
        "non-string names",
        {
          compareTargetName: 1,
          configurationPath: 7,
          measureBuildTargetName: null,
          measureTargetName: 7,
        },
      ],
      [
        "blank names",
        {
          compareTargetName: " ",
          configurationPath: "",
          measureBuildTargetName: "",
          measureTargetName: "  ",
        },
      ],
    ])("falls back to the default names given %s", (_description, options) => {
      expect.hasAssertions();
      // A typo in a name must not stop the project graph being built.
      expect(
        service.resolvePluginOptions({
          ...options,
          projectConfigurationPath: PATH,
        }),
      ).toStrictEqual({
        buildTargetName: "build",
        compareTargetName: "codometer-compare",
        configurationPath: undefined,
        inputs: [],
        measureBuildTargetName: "codometer-measure-build",
        measureTargetName: "codometer-measure",
        projectConfigurationPath: PATH,
        sourceInput: undefined,
      });
    });

    it("takes false for no build target at all", () => {
      expect.hasAssertions();

      expect(
        service.resolvePluginOptions({
          buildTargetName: false,
          projectConfigurationPath: PATH,
        }).buildTargetName,
      ).toBe(false);
    });

    it("refuses true, which names no build target", () => {
      expect.hasAssertions();

      expect(() =>
        service.resolvePluginOptions({
          buildTargetName: true,
          projectConfigurationPath: PATH,
        }),
      ).toThrow(
        'The "buildTargetName" option of @codometer/nx takes the name of a target, or false for none, not true.',
      );
    });

    it("overrides one option without disturbing the others", () => {
      expect.hasAssertions();

      expect(
        service.resolvePluginOptions({
          measureTargetName: "fast",
          projectConfigurationPath: PATH,
        }),
      ).toStrictEqual({
        buildTargetName: "build",
        compareTargetName: "codometer-compare",
        configurationPath: undefined,
        inputs: [],
        measureBuildTargetName: "codometer-measure-build",
        measureTargetName: "fast",
        projectConfigurationPath: PATH,
        sourceInput: undefined,
      });
    });

    it.each([
      ["limitTargetName", "measureTargetName"],
      ["weighTargetName", "measureBuildTargetName"],
    ])(
      "refuses a registration that still sets %s, naming %s",
      (removed, replacement) => {
        expect.hasAssertions();
        expect(() =>
          service.resolvePluginOptions({
            projectConfigurationPath: PATH,
            [removed]: "fast",
          }),
        ).toThrow(
          `The "${removed}" option was renamed to "${replacement}" in @codometer/nx.`,
        );
      },
    );

    it.each([
      ["a command", "pnpm exec codometer"],
      ["a blank command", ""],
    ])("refuses a registration that still sets %s", (_description, command) => {
      expect.hasAssertions();
      expect(() =>
        service.resolvePluginOptions({
          command,
          projectConfigurationPath: PATH,
        }),
      ).toThrow(
        'The "command" option was removed in 0.1.0: @codometer/nx now runs codometer in-process.',
      );
    });

    it.each([
      ["a list", ["a", "b"], ["a", "b"]],
      ["untrimmed and blank entries", [" a ", "", "  "], ["a"]],
      ["non-string entries", ["a", 7, null], ["a"]],
      [
        "input objects, which pass through",
        ["a", { externalDependencies: ["@codometer/cli"] }, [1]],
        ["a", { externalDependencies: ["@codometer/cli"] }],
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
