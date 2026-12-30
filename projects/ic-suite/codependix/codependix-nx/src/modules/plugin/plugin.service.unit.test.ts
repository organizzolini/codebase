import { existsSync, readFileSync, statSync } from "node:fs";

import { ConfigurationModule } from "@codependix/input";
import { createMock } from "@golevelup/ts-vitest";
import { logger as devkitLogger } from "@nx/devkit";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  WorkspaceProjectModule,
  WorkspaceProjectService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TargetsModule } from "./modules/targets/targets.module";
import { TargetsService } from "./modules/targets/targets.service";
import { ToolInputsModule } from "./modules/tool-inputs/tool-inputs.module";
import { ToolInputsService } from "./modules/tool-inputs/tool-inputs.service";
import { TsconfigInputsModule } from "./modules/tsconfig-inputs/tsconfig-inputs.module";
import { TsconfigInputsService } from "./modules/tsconfig-inputs/tsconfig-inputs.service";
import { PluginService } from "./plugin.service";

import type { InferenceLogger, InferredTargets } from "./plugin.types";
import type { Stats } from "node:fs";

vi.mock("node:fs", () => ({
  existsSync: vi.fn<() => boolean>(),
  readFileSync: vi.fn<() => string>(() => "{}"),
  statSync: vi.fn<() => undefined>(),
}));

/** The folders of the fake workspace that are projects. */
const PROJECTS = new Set(
  [
    "",
    "/configuration",
    "/packages/alpha",
    "/tools",
    "/tools/configuration",
  ].map((folder) => `/workspace${folder}/project.json`),
);

/** The two targets of one project, hashing `cacheInputs` last. */
function targetsOf(
  projectRoot: string,
  cacheInputs: readonly string[],
): InferredTargets {
  return {
    "codependix-compare": {
      cache: false,
      executor: "@codependix/nx:compare",
      options: { projectDirectory: projectRoot },
    },
    "codependix-measure": {
      cache: true,
      configurations: { check: {}, write: { write: true } },
      defaultConfiguration: "check",
      executor: "@codependix/nx:measure",
      inputs: [
        "default",
        "^default",
        "{workspaceRoot}/configuration/codependix.config.ts",
        "{projectRoot}/configuration/codependix.config.ts",
        "{projectRoot}/configuration/tsconfig.json",
        ...cacheInputs,
      ],
      options: {},
      outputs: [],
    },
  };
}

describe(PluginService, () => {
  let logger: InferenceLogger;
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
        TargetsService,
        WorkspaceProjectService,
        { provide: ToolInputsService, useValue: toolInputsService },
        { provide: TsconfigInputsService, useValue: tsconfigInputsService },
      ],
    }));
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(readFileSync).mockReturnValue("{}");
    vi.mocked(existsSync).mockImplementation((file) =>
      PROJECTS.has(String(file)),
    );
    vi.mocked(statSync).mockReturnValue(
      createMock<Stats>({ isFile: () => true }),
    );
    logger = createMock<InferenceLogger>();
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
      imports: [
        ConfigurationModule,
        TargetsModule,
        ToolInputsModule,
        TsconfigInputsModule,
        WorkspaceProjectModule,
      ],
    });

    expect(instance).toBeInstanceOf(PluginService);
  });

  describe("resolveConfigurationPath", () => {
    it("uses a path the target was given without reading nx.json", () => {
      expect.hasAssertions();

      expect(
        service.resolveConfigurationPath({
          configuration: "elsewhere.ts",
          workspaceRoot: "/workspace",
        }),
      ).toBe("elsewhere.ts");
      expect(readFileSync).not.toHaveBeenCalled();
    });

    it.each(["", "   "])(
      "refuses a blank configuration option %j, naming the executor option",
      (configuration) => {
        expect.hasAssertions();

        expect(() =>
          service.resolveConfigurationPath({
            configuration,
            workspaceRoot: "/workspace",
          }),
        ).toThrow("`configuration` executor option");
        expect(readFileSync).not.toHaveBeenCalled();
      },
    );

    it("re-reads the path this plugin was registered with from nx.json", () => {
      expect.hasAssertions();

      vi.mocked(readFileSync).mockReturnValue(
        JSON.stringify({
          plugins: [
            {
              options: {
                configurationPath: "registered.config.ts",
                projectConfigurationPath: "codependix.config.ts",
                projectTsconfigPath: "tsconfig.json",
              },
              plugin: "@codependix/nx",
            },
          ],
        }),
      );

      expect(
        service.resolveConfigurationPath({ workspaceRoot: "/workspace" }),
      ).toBe("registered.config.ts");
      expect(readFileSync).toHaveBeenCalledWith("/workspace/nx.json", "utf8");
    });

    it("refuses a gate given no path when nx.json cannot be read", () => {
      expect.hasAssertions();

      vi.mocked(readFileSync).mockImplementation(() => {
        throw new Error("ENOENT");
      });

      expect(() =>
        service.resolveConfigurationPath({ workspaceRoot: "/workspace" }),
      ).toThrow("`configurationPath` option on the @codependix/nx plugin");
    });

    it("refuses a gate given no path when the registration names none", () => {
      expect.hasAssertions();

      vi.mocked(readFileSync).mockReturnValue(
        JSON.stringify({ plugins: [{ plugin: "@codependix/nx" }] }),
      );

      expect(() =>
        service.resolveConfigurationPath({ workspaceRoot: "/workspace" }),
      ).toThrow("`configurationPath` option on the @codependix/nx plugin");
    });
  });

  describe("inferTargets", () => {
    it("uses explicit toolInputs directly without resolving from the workspace", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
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
            targetsOf("packages/alpha", ["{workspaceRoot}/explicit/src/**/*"]),
          ],
        ]),
      );
      expect(toolInputsService.resolveToolInputs).not.toHaveBeenCalled();
      expect(
        tsconfigInputsService.resolveTsconfigInputs,
      ).not.toHaveBeenCalled();
    });

    it("resolves cache inputs and infers both targets when toolInputs is omitted", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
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
      // correct, the command line's own sources and root tsconfig chain last.
      expect(targets).toStrictEqual(
        new Map([
          [
            "packages/alpha",
            targetsOf("packages/alpha", [
              "{workspaceRoot}/tool/src/**/*",
              "{workspaceRoot}/tsconfig.json",
            ]),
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

    it("defaults to Nx's logger when resolving cache inputs without a caller logger", async () => {
      expect.hasAssertions();

      await service.inferTargets({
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

    it.each([
      ["packages/alpha", "configuration/codependix.config.ts"],
      [".,packages/alpha", "codependix.config.ts"],
    ])(
      "gives targets to %s, the root only where it holds the configuration",
      async (projectRoots, configurationPath) => {
        expect.hasAssertions();

        const targets = await service.inferTargets({
          logger,
          options: {
            configurationPath,
            projectConfigurationPath: "codependix.config.ts",
            projectTsconfigPath: "configuration/tsconfig.json",
          },
          projectConfigurationFiles: [
            "project.json",
            "packages/alpha/project.json",
          ],
          workspaceRoot: "/workspace",
        });

        expect([...targets.keys()].join(",")).toBe(projectRoots);
        // Its own closure is the whole workspace, so it stands for it.
        expect(
          [...targets.values()].map(
            (inferred) => inferred["codependix-measure"]?.cache,
          ),
        ).toStrictEqual(
          projectRoots === "packages/alpha" ? [true] : [false, true],
        );
      },
    );

    it("refuses a workspace configuration that names no file", async () => {
      expect.hasAssertions();

      vi.mocked(statSync).mockReturnValue(undefined);

      await expect(
        service.inferTargets({
          logger,
          options: {
            configurationPath: "tools/codependix.config.ts",
            projectConfigurationPath: "codependix.config.ts",
            projectTsconfigPath: "configuration/tsconfig.json",
          },
          projectConfigurationFiles: ["packages/alpha/project.json"],
          workspaceRoot: "/workspace",
        }),
      ).rejects.toThrow(
        `"tools/codependix.config.ts", which is not a file of the workspace`,
      );
    });

    it.each([
      ["at the root, without a root project", "codependix.config.ts"],
      ["in a plain folder", "shared/codependix.config.ts"],
    ])(
      "infers the projects' own targets alone for a configuration %s",
      async (_place, configurationPath) => {
        expect.hasAssertions();

        vi.mocked(existsSync).mockImplementation(
          (file) => String(file) === "/workspace/packages/alpha/project.json",
        );

        const targets = await service.inferTargets({
          logger,
          options: {
            configurationPath,
            projectConfigurationPath: "codependix.config.ts",
            projectTsconfigPath: "configuration/tsconfig.json",
          },
          projectConfigurationFiles: ["packages/alpha/project.json"],
          workspaceRoot: "/workspace",
        });
        const alpha = targets.get("packages/alpha");

        expect([...targets.keys()]).toStrictEqual(["packages/alpha"]);
        expect(alpha?.["codependix-measure"]?.cache).toBe(true);
        expect(alpha?.["codependix-compare"]?.options).toStrictEqual({
          projectDirectory: "packages/alpha",
        });
      },
    );

    it("gives a package.json project holding the configuration the workspace's targets", async () => {
      expect.hasAssertions();

      vi.mocked(existsSync).mockImplementation((file) =>
        [
          "/workspace/fixtures/package.json",
          "/workspace/packages/alpha/project.json",
          "/workspace/tools/package.json",
        ].includes(String(file)),
      );
      vi.mocked(readFileSync).mockImplementation((file) =>
        String(file).endsWith("tools/package.json") ||
        String(file).endsWith("fixtures/package.json")
          ? '{"name":"tools"}'
          : "{}",
      );

      const targets = await service.inferTargets({
        logger,
        options: {
          configurationPath: "tools/codependix.config.ts",
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: [
          "packages/alpha/project.json",
          "tools/package.json",
          "fixtures/package.json",
        ],
        workspaceRoot: "/workspace",
      });

      // A `package.json` alone gives a project no targets of its own.
      expect([...targets.keys()]).toStrictEqual(["packages/alpha", "tools"]);
      expect(targets.get("tools")?.["codependix-measure"]?.cache).toBe(false);
      expect(
        targets.get("tools")?.["codependix-compare"]?.options,
      ).toStrictEqual({});
    });

    it("reads a configuration path written with a leading ./", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        logger,
        options: {
          configurationPath: "./tools/codependix.config.ts",
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: ["tools/project.json"],
        workspaceRoot: "/workspace",
      });
      const measure = targets.get("tools")?.["codependix-measure"];

      expect(measure?.cache).toBe(false);
      expect(measure?.inputs).toContain(
        "{workspaceRoot}/tools/codependix.config.ts",
      );
    });

    it("infers nothing from a matched codependix configuration file", async () => {
      expect.hasAssertions();

      // The glob matches it only so that editing it re-runs inference.
      const targets = await service.inferTargets({
        logger,
        options: {
          configurationPath: "codependix.config.ts",
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: ["packages/alpha/codependix.config.ts"],
        workspaceRoot: "/workspace",
      });

      expect(targets.size).toBe(0);
    });

    it("names the gate and its configuration input after the registration", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        logger,
        options: {
          compareTargetName: "changes",
          configurationPath: "codependix.config.ts",
          measureTargetName: "boundaries",
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(Object.keys(targets.get("packages/alpha") ?? {})).toStrictEqual([
        "changes",
        "boundaries",
      ]);
      expect(targets.get("packages/alpha")?.["boundaries"]?.inputs).toContain(
        "{workspaceRoot}/codependix.config.ts",
      );
    });

    it("gives the deepest project holding the configuration the workspace's targets", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        logger,
        options: {
          configurationPath: "tools/configuration/suite/codependix.config.ts",
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "configuration/tsconfig.json",
        },
        projectConfigurationFiles: [
          "tools/project.json",
          "tools/configuration/project.json",
          "packages/alpha/project.json",
        ],
        workspaceRoot: "/workspace",
      });
      const workspace = targets.get("tools/configuration");

      expect(workspace?.["codependix-compare"]?.options).toStrictEqual({});
      expect(workspace?.["codependix-measure"]?.cache).toBe(false);
      expect(
        workspace?.["codependix-measure"]?.configurations?.["write"],
      ).toStrictEqual({
        workspace: true,
        write: true,
      });
      expect(workspace?.["codependix-measure"]).not.toHaveProperty("outputs");

      for (const root of ["tools", "packages/alpha"]) {
        expect(targets.get(root)?.["codependix-measure"]?.cache).toBe(true);
        expect(
          targets.get(root)?.["codependix-compare"]?.options,
        ).toStrictEqual({
          projectDirectory: root,
        });
      }
    });

    it("refuses to infer targets for a registration naming no configuration path", async () => {
      expect.hasAssertions();

      await expect(
        service.inferTargets({
          logger,
          options: {},
          projectConfigurationFiles: ["packages/alpha/project.json"],
          workspaceRoot: "/workspace",
        }),
      ).rejects.toThrow(
        /`configurationPath` option on the @codependix\/nx plugin/,
      );
    });
  });

  describe("resolvePluginOptions", () => {
    it("reads the target name and configuration path a registration gives", () => {
      expect.hasAssertions();

      expect(
        service.resolvePluginOptions({
          options: {
            configurationPath: "configuration/codependix.config.ts",
            measureTargetName: "boundaries",
            projectConfigurationPath: "configuration/codependix.config.ts",
            projectTsconfigPath: "configuration/tsconfig.json",
          },
        }),
      ).toStrictEqual({
        compareTargetName: "codependix-compare",
        configurationPath: "configuration/codependix.config.ts",
        measureTargetName: "boundaries",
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
      ["a non-string path", { configurationPath: 7, measureTargetName: false }],
      ["an empty path", { configurationPath: "", measureTargetName: "" }],
      ["only a target name", { measureTargetName: "boundaries" }],
    ])(
      "refuses a registration with no usable path given %s",
      (_description, options) => {
        expect.hasAssertions();

        expect(() => service.resolvePluginOptions({ options })).toThrow(
          "`configurationPath`",
        );
      },
    );

    it("falls back to the default target names when the registered ones are unusable", () => {
      expect.hasAssertions();

      // A typo in nx.json must not stop the project graph from being built.
      expect(
        service.resolvePluginOptions({
          options: {
            compareTargetName: "",
            configurationPath: "codependix.config.ts",
            measureTargetName: 3,
            projectConfigurationPath: "codependix.config.ts",
            projectTsconfigPath: "configuration/tsconfig.json",
          },
        }),
      ).toStrictEqual({
        compareTargetName: "codependix-compare",
        configurationPath: "codependix.config.ts",
        measureTargetName: "codependix-measure",
        projectConfigurationPath: "codependix.config.ts",
        projectTsconfigPath: "configuration/tsconfig.json",
      });
    });
  });

  it("refuses the renamed option, naming the new one", () => {
    expect.hasAssertions();

    expect(() =>
      service.resolvePluginOptions({
        options: { gateTargetName: "boundaries" },
      }),
    ).toThrow('renamed to "measureTargetName"');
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
