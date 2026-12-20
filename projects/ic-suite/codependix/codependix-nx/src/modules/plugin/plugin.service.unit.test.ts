import { ConfigurationModule } from "@codependix/input";
import { createMock } from "@golevelup/ts-vitest";
import { logger as devkitLogger } from "@nx/devkit";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ToolInputsModule } from "./modules/tool-inputs/tool-inputs.module";
import { ToolInputsService } from "./modules/tool-inputs/tool-inputs.service";
import { TsconfigInputsModule } from "./modules/tsconfig-inputs/tsconfig-inputs.module";
import { TsconfigInputsService } from "./modules/tsconfig-inputs/tsconfig-inputs.service";
import { PluginService } from "./plugin.service";

import type { ToolInputsLogger } from "./plugin.types";

describe(PluginService, () => {
  let logger: ToolInputsLogger;
  let service: PluginService;
  let toolInputsService: ReturnType<typeof createMock<ToolInputsService>>;
  let tsconfigInputsService: ReturnType<
    typeof createMock<TsconfigInputsService>
  >;

  beforeAll(async () => {
    toolInputsService = createMock<ToolInputsService>();
    tsconfigInputsService = createMock<TsconfigInputsService>();
    ({ instance: service } = await buildTestingModule(PluginService, {
      imports: [ConfigurationModule],
      providers: [
        { provide: ToolInputsService, useValue: toolInputsService },
        { provide: TsconfigInputsService, useValue: tsconfigInputsService },
      ],
    }));
  });

  beforeEach(() => {
    vi.clearAllMocks();
    logger = createMock<ToolInputsLogger>();
    toolInputsService.resolveToolInputs.mockReturnValue([
      "{workspaceRoot}/tool/src/**/*",
    ]);
    tsconfigInputsService.resolveTsconfigInputs.mockReturnValue([
      "{workspaceRoot}/tsconfig.json",
    ]);
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(PluginService, {
      imports: [ConfigurationModule, ToolInputsModule, TsconfigInputsModule],
    });

    expect(instance).toBeInstanceOf(PluginService);
  });

  describe("inferTargets", () => {
    it("uses explicit toolInputs directly without resolving from the workspace", () => {
      expect.hasAssertions();

      const targets = service.inferTargets({
        options: {
          configurationPath: "configuration/codependix.config.ts",
          projectConfigurationPath: "configuration/codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        toolInputs: ["{workspaceRoot}/explicit/src/**/*"],
        workspaceRoot: "/workspace",
      });

      expect(targets).toStrictEqual(
        new Map([
          [
            "packages/alpha",
            {
              "codependix-bound": {
                cache: true,
                executor: "@codependix/nx:gate",
                inputs: [
                  "default",
                  "^default",
                  "{workspaceRoot}/configuration/codependix.config.ts",
                  "{projectRoot}/configuration/codependix.config.ts",
                  "{projectRoot}/configuration/tsconfig.json",
                  "{workspaceRoot}/explicit/src/**/*",
                ],
                options: {},
              },
            },
          ],
        ]),
      );
      expect(toolInputsService.resolveToolInputs).not.toHaveBeenCalled();
      expect(
        tsconfigInputsService.resolveTsconfigInputs,
      ).not.toHaveBeenCalled();
    });

    it("resolves cache inputs and infers a cached gate when toolInputs is omitted", () => {
      expect.hasAssertions();

      const targets = service.inferTargets({
        logger,
        options: {
          configurationPath: "configuration/codependix.config.ts",
          projectConfigurationPath: "configuration/codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      // Pinned exactly: the inputs are what make `nx affected` and the cache
      // correct — the command line's own sources and root tsconfig chain last,
      // since no judged project depends on them — and `configurations` is
      // absent so an aggregator's own configuration falls through to the defaults.
      expect(targets).toStrictEqual(
        new Map([
          [
            "packages/alpha",
            {
              "codependix-bound": {
                cache: true,
                executor: "@codependix/nx:gate",
                inputs: [
                  "default",
                  "^default",
                  "{workspaceRoot}/configuration/codependix.config.ts",
                  "{projectRoot}/configuration/codependix.config.ts",
                  "{projectRoot}/configuration/tsconfig.json",
                  "{workspaceRoot}/tool/src/**/*",
                  "{workspaceRoot}/tsconfig.json",
                ],
                options: {},
              },
            },
          ],
        ]),
      );
      expect(
        toolInputsService.resolveToolInputs,
      ).toHaveBeenCalledExactlyOnceWith({
        logger,
        workspaceRoot: "/workspace",
      });
      expect(
        tsconfigInputsService.resolveTsconfigInputs,
      ).toHaveBeenCalledExactlyOnceWith({
        logger,
        workspaceRoot: "/workspace",
      });
    });

    it("defaults to Nx's logger when resolving cache inputs without a caller logger", () => {
      expect.hasAssertions();

      service.inferTargets({
        options: {
          configurationPath: "configuration/codependix.config.ts",
          projectConfigurationPath: "configuration/codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(
        toolInputsService.resolveToolInputs,
      ).toHaveBeenCalledExactlyOnceWith({
        logger: devkitLogger,
        workspaceRoot: "/workspace",
      });
      expect(
        tsconfigInputsService.resolveTsconfigInputs,
      ).toHaveBeenCalledExactlyOnceWith({
        logger: devkitLogger,
        workspaceRoot: "/workspace",
      });
    });

    it("skips the workspace root, whose closure is the whole workspace", () => {
      expect.hasAssertions();

      const targets = service.inferTargets({
        logger,
        options: {
          configurationPath: "codependix.config.ts",
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: [
          "project.json",
          "packages/alpha/project.json",
        ],
        workspaceRoot: "/workspace",
      });

      expect([...targets.keys()]).toStrictEqual(["packages/alpha"]);
    });

    it("infers nothing from a matched codependix configuration file", () => {
      expect.hasAssertions();

      // The glob matches it only so that editing it re-runs inference.
      expect(
        service.inferTargets({
          logger,
          options: {
            configurationPath: "codependix.config.ts",
            projectConfigurationPath: "codependix.config.ts",
            projectTsconfigPath: "configuration/tsconfig.json",
          },
          projectConfigurationFiles: ["packages/alpha/codependix.config.ts"],
          workspaceRoot: "/workspace",
        }).size,
      ).toBe(0);
    });

    it("names the gate and its configuration input after the registration", () => {
      expect.hasAssertions();

      const targets = service.inferTargets({
        logger,
        options: {
          configurationPath: "codependix.config.ts",
          gateTargetName: "boundaries",
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(Object.keys(targets.get("packages/alpha") ?? {})).toStrictEqual([
        "boundaries",
      ]);
      expect(targets.get("packages/alpha")?.["boundaries"]?.inputs).toContain(
        "{workspaceRoot}/codependix.config.ts",
      );
    });

    it("refuses to infer a gate for a registration naming no configuration path", () => {
      expect.hasAssertions();

      expect(() =>
        service.inferTargets({
          logger,
          options: {},
          projectConfigurationFiles: ["packages/alpha/project.json"],
          workspaceRoot: "/workspace",
        }),
      ).toThrow(/`configurationPath` option on the @codependix\/nx plugin/);
    });
  });

  describe("resolvePluginOptions", () => {
    it("reads the target name and configuration path a registration gives", () => {
      expect.hasAssertions();

      expect(
        service.resolvePluginOptions({
          options: {
            configurationPath: "configuration/codependix.config.ts",
            gateTargetName: "boundaries",
            projectConfigurationPath: "configuration/codependix.config.ts",
            projectTsconfigPath: "configuration/tsconfig.json",
          },
        }),
      ).toStrictEqual({
        configurationPath: "configuration/codependix.config.ts",
        gateTargetName: "boundaries",
        projectConfigurationPath: "configuration/codependix.config.ts",
        projectTsconfigPath: "configuration/tsconfig.json",
      });
    });

    it.each([
      ["absent", { configurationPath: "codependix.config.ts" }],
      [
        "empty",
        {
          configurationPath: "codependix.config.ts",
          projectConfigurationPath: "",
        },
      ],
    ])(
      "refuses a registration whose projectConfigurationPath is %s",
      (_description, options) => {
        expect.hasAssertions();

        expect(() => service.resolvePluginOptions({ options })).toThrow(
          "`projectConfigurationPath`",
        );
      },
    );

    it.each([
      [
        "absent",
        {
          configurationPath: "codependix.config.ts",
          projectConfigurationPath: "codependix.config.ts",
        },
      ],
      [
        "empty",
        {
          configurationPath: "codependix.config.ts",
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "",
        },
      ],
    ])(
      "refuses a registration whose projectTsconfigPath is %s",
      (_description, options) => {
        expect.hasAssertions();

        expect(() => service.resolvePluginOptions({ options })).toThrow(
          "`projectTsconfigPath`",
        );
      },
    );

    it.each([
      ["nothing registered", undefined],
      ["a null registration", null],
      ["a string registration", "@codependix/nx"],
      ["an empty registration", {}],
      ["a non-string path", { configurationPath: 7, gateTargetName: false }],
      ["an empty path", { configurationPath: "", gateTargetName: "" }],
      ["only a target name", { gateTargetName: "boundaries" }],
    ])(
      "refuses a registration with no usable path given %s",
      (_description, options) => {
        expect.hasAssertions();

        expect(() => service.resolvePluginOptions({ options })).toThrow(
          "`configurationPath`",
        );
      },
    );

    it("falls back to the default target name when the registered one is unusable", () => {
      expect.hasAssertions();

      // A typo in nx.json must not stop the project graph from being built.
      expect(
        service.resolvePluginOptions({
          options: {
            configurationPath: "codependix.config.ts",
            gateTargetName: 3,
            projectConfigurationPath: "codependix.config.ts",
            projectTsconfigPath: "configuration/tsconfig.json",
          },
        }),
      ).toStrictEqual({
        configurationPath: "codependix.config.ts",
        gateTargetName: "codependix-bound",
        projectConfigurationPath: "codependix.config.ts",
        projectTsconfigPath: "configuration/tsconfig.json",
      });
    });
  });

  describe("readRegisteredOptions", () => {
    it("returns the options this plugin is registered with", () => {
      expect.hasAssertions();

      expect(
        service.readRegisteredOptions({
          plugins: [
            "@nx/js",
            { options: { gateTargetName: "other" }, plugin: "@other/nx" },
            {
              options: { configurationPath: "registered.config.ts" },
              plugin: "@codependix/nx",
            },
          ],
        }),
      ).toStrictEqual({ configurationPath: "registered.config.ts" });
    });

    it.each([
      ["no nx.json", undefined],
      ["a null nx.json", null],
      ["no plugins", {}],
      ["plugins that are not a list", { plugins: "@codependix/nx" }],
      ["a registration without options", { plugins: ["@codependix/nx"] }],
      ["a null plugin entry", { plugins: [null] }],
      ["only other plugins", { plugins: [{ plugin: "@other/nx" }] }],
    ])("returns nothing given %s", (_description, nxConfiguration) => {
      expect.hasAssertions();
      expect(service.readRegisteredOptions(nxConfiguration)).toBeUndefined();
    });
  });
});
