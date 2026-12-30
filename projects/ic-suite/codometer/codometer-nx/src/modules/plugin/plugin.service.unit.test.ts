import { InputsModule } from "@codometer/core";
import { ConfigurationModule } from "@codometer/input";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import {
  ConfigurationSourcesModule,
  ExecutionService,
  TaskOutputsService,
  WorkspaceProjectService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../testing/fake-workspace";
import { OptionsService } from "../options/options.service";
import { WeighedFilesService } from "../weighed-files/weighed-files.service";

import { ComparedProjectsService } from "./modules/compared-projects/compared-projects.service";
import { HashedFilesService } from "./modules/hashed-files/hashed-files.service";
import { MeasurementFilesService } from "./modules/measurement-files/measurement-files.service";
import { WeighedInputsService } from "./modules/targets/modules/weighed-inputs/weighed-inputs.service";
import { TargetsService } from "./modules/targets/targets.service";
import { PluginService } from "./plugin.service";

import type { FakeWorkspace } from "../../../testing/fake-workspace";
import type { InferredTargets } from "./plugin.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the PluginService is built with. */
const DEPENDENCIES = {
  imports: [ConfigurationModule, ConfigurationSourcesModule, InputsModule],
  providers: [
    ComparedProjectsService,
    ExecutionService,
    HashedFilesService,
    OptionsService,
    TargetsService,
    TaskOutputsService,
    WeighedFilesService,
    WeighedInputsService,
    WorkspaceProjectService,
    MeasurementFilesService,
  ],
} satisfies TestingModuleOptions;

/** The registration every case runs with. */
const OPTIONS = { projectConfigurationPath: "codometer.config.ts" };

/** A configuration writing both files. */
const CONFIGURATION =
  'export default { format: "json", outputs: [{ path: "codometer-report.json", type: "json" }, { path: "documentation/codometer.md", type: "markdown" }] };';

describe(PluginService, () => {
  let service: PluginService;
  let workspace: FakeWorkspace | undefined;

  /** Builds the fake workspace the case under test runs against. */
  function build(files: Record<string, string>): FakeWorkspace {
    workspace = createFakeWorkspace(files);

    return workspace;
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PluginService,
      DEPENDENCIES,
    ));
  });

  afterEach(() => {
    workspace?.remove();
    workspace = undefined;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PluginService, DEPENDENCIES);

    expect(instance).toBeInstanceOf(PluginService);
  });

  describe("inferTargets", () => {
    it("gives a target to each project that holds the configuration, and to no other", async () => {
      expect.hasAssertions();

      const { root } = build({
        "package.json": '{"workspaces":["packages/*"]}',
        "packages/alpha/codometer.config.ts": CONFIGURATION,
        "packages/alpha/project.json": "{}",
        "packages/beta/codometer.config.ts": CONFIGURATION,
        "packages/beta/package.json": '{"name":"beta"}',
        "packages/gamma/project.json": "{}",
      });

      const targets = await service.inferTargets({
        options: OPTIONS,
        projectFiles: [
          "packages/alpha/project.json",
          "packages/beta/package.json",
          "packages/gamma/project.json",
        ],
        workspaceRoot: root,
      });

      // `gamma` is a project but holds no configuration.
      expect([...targets.keys()]).toStrictEqual([
        "packages/alpha",
        "packages/beta",
      ]);
    });

    it("looks for the configuration only at the configured path", async () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/codometer.config.ts": CONFIGURATION,
        "packages/alpha/project.json": "{}",
        "packages/beta/configuration/codometer.config.ts": CONFIGURATION,
        "packages/beta/project.json": "{}",
      });

      const targets = await service.inferTargets({
        options: {
          projectConfigurationPath: "configuration/codometer.config.ts",
        },
        projectFiles: [
          "packages/alpha/project.json",
          "packages/beta/project.json",
        ],
        workspaceRoot: root,
      });

      expect([...targets.keys()]).toStrictEqual(["packages/beta"]);
    });

    it("gives the workspace root a target when the root holds the configuration", async () => {
      expect.hasAssertions();

      const { root } = build({
        "codometer.config.ts": CONFIGURATION,
        "package.json": '{"nx":{}}',
      });

      const targets = await service.inferTargets({
        options: OPTIONS,
        projectFiles: ["package.json"],
        workspaceRoot: root,
      });

      expect([...targets.keys()]).toStrictEqual(["."]);
    });

    it("gives no target to a configuration in a folder that is no project", async () => {
      expect.hasAssertions();

      const { root } = build({
        "fixtures/sample/codometer.config.ts": CONFIGURATION,
        "fixtures/sample/package.json": '{"name":"sample"}',
        "package.json": '{"workspaces":["packages/*"]}',
      });

      await expect(
        service.inferTargets({
          options: OPTIONS,
          projectFiles: ["fixtures/sample/package.json"],
          workspaceRoot: root,
        }),
      ).resolves.toHaveProperty("size", 0);
    });

    it("gives a project holding two manifests one set of targets", async () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/codometer.config.ts": CONFIGURATION,
        "packages/alpha/package.json": '{"name":"alpha"}',
        "packages/alpha/project.json": "{}",
      });

      await expect(
        service.inferTargets({
          options: OPTIONS,
          projectFiles: [
            "packages/alpha/package.json",
            "packages/alpha/project.json",
          ],
          workspaceRoot: root,
        }),
      ).resolves.toHaveProperty("size", 1);
    });

    it("infers nothing when Nx matched no project", async () => {
      expect.hasAssertions();

      await expect(
        service.inferTargets({
          options: OPTIONS,
          projectFiles: [],
          workspaceRoot: build({}).root,
        }),
      ).resolves.toHaveProperty("size", 0);
    });

    it("refuses a registration that names no configuration path", async () => {
      expect.hasAssertions();

      await expect(
        service.inferTargets({
          options: {},
          projectFiles: [],
          workspaceRoot: build({}).root,
        }),
      ).rejects.toThrow("projectConfigurationPath is required");
    });

    /** Infers the targets of one project holding the configuration. */
    async function inferAlpha(
      options: Record<string, unknown> = OPTIONS,
    ): Promise<InferredTargets | undefined> {
      const { root } = build({
        "codometer.workspace.ts": "",
        "packages/alpha/codometer.config.ts": CONFIGURATION,
        "packages/alpha/configuration/codometer.config.ts": CONFIGURATION,
        "packages/alpha/project.json": "{}",
        "project.json": "{}",
        "tools/codometer.ts": "",
      });

      const targets = await service.inferTargets({
        options,
        projectFiles: ["packages/alpha/project.json"],
        workspaceRoot: root,
      });

      return targets.get("packages/alpha");
    }

    it("infers no compare target without a workspace configuration", async () => {
      expect.hasAssertions();

      const targets = await inferAlpha();

      expect(Object.keys(targets ?? {})).toStrictEqual([
        "codometer-measure-build",
        "codometer-measure",
      ]);
    });

    it("infers an uncached compare target of the project alone, waiting for nothing", async () => {
      expect.hasAssertions();

      const targets = await inferAlpha({
        ...OPTIONS,
        configurationPath: "tools/codometer.ts",
      });

      expect(targets?.["codometer-compare"]).toStrictEqual({
        cache: false,
        executor: "@codometer/nx:compare",
        options: {
          config: "tools/codometer.ts",
          projectDirectory: "packages/alpha",
        },
      });
    });

    it("adds every declared input after the ones it always names, to both measure targets", async () => {
      expect.hasAssertions();

      const targets = await inferAlpha({
        ...OPTIONS,
        inputs: ["{workspaceRoot}/a.json", "{workspaceRoot}/a/b.json"],
      });

      for (const name of ["codometer-measure", "codometer-measure-build"]) {
        expect(targets?.[name]?.inputs?.slice(-2)).toStrictEqual([
          "{workspaceRoot}/a.json",
          "{workspaceRoot}/a/b.json",
        ]);
      }
    });

    it("honors registered target names and configuration path", async () => {
      expect.hasAssertions();

      const targets = await inferAlpha({
        compareTargetName: "diff",
        configurationPath: "codometer.workspace.ts",
        measureBuildTargetName: "heavy",
        measureTargetName: "fast",
        projectConfigurationPath: "configuration/codometer.config.ts",
      });

      expect(Object.keys(targets ?? {})).toStrictEqual([
        "heavy",
        "fast",
        "diff",
      ]);
      expect(targets?.["fast"]?.options).toMatchObject({
        config: "configuration/codometer.config.ts",
      });
    });
  });

  describe("the workspace configuration project", () => {
    /** The registration naming a workspace configuration. */
    const WORKSPACE_OPTIONS = {
      ...OPTIONS,
      configurationPath: "tools/shared/codometer.workspace.ts",
    };

    /** Infers over a repository whose `tools` project holds the workspace configuration. */
    async function infer(
      files: Record<string, string>,
      projectFiles: string[],
    ): Promise<Map<string, InferredTargets>> {
      const { root } = build(files);

      return service.inferTargets({
        options: WORKSPACE_OPTIONS,
        projectFiles,
        workspaceRoot: root,
      });
    }

    it("gets a compare target of the whole repository, and nothing else", async () => {
      expect.hasAssertions();

      const targets = await infer(
        {
          "tools/project.json": "{}",
          "tools/shared/codometer.workspace.ts": "",
        },
        ["tools/project.json"],
      );

      expect(targets.get("tools")).toStrictEqual({
        "codometer-compare": {
          cache: false,
          executor: "@codometer/nx:compare",
          options: { config: "tools/shared/codometer.workspace.ts" },
        },
      });
    });

    it.each([
      ["outermost first", ["package.json", "tools/project.json"]],
      ["deepest first", ["tools/project.json", "package.json"]],
    ])(
      "is the deepest project holding the file, listed %s",
      async (_description, projectFiles) => {
        expect.hasAssertions();

        const targets = await infer(
          {
            "package.json": '{"nx":{}}',
            "tools/project.json": "{}",
            "tools/shared/codometer.workspace.ts": "",
          },
          projectFiles,
        );

        expect([...targets.keys()]).toStrictEqual(["tools"]);
      },
    );

    it("gets no compare target when it declares no change to report", async () => {
      expect.hasAssertions();

      const targets = await infer(
        {
          "tools/project.json": "{}",
          "tools/shared/codometer.workspace.ts":
            'export default { format: "json" };',
        },
        ["tools/project.json"],
      );

      expect(targets.size).toBe(0);
    });

    it("reads a configuration path written with a leading ./", async () => {
      expect.hasAssertions();

      const { root } = build({
        "tools/project.json": "{}",
        "tools/shared/codometer.workspace.ts": "",
      });
      const targets = await service.inferTargets({
        options: {
          ...OPTIONS,
          configurationPath: "./tools/shared/codometer.workspace.ts",
        },
        projectFiles: ["tools/project.json"],
        workspaceRoot: root,
      });

      expect(
        targets.get("tools")?.["codometer-compare"]?.options,
      ).toStrictEqual({
        config: "tools/shared/codometer.workspace.ts",
      });
    });

    it("fails the graph when the configuration path names a folder", async () => {
      expect.hasAssertions();

      await expect(
        infer(
          {
            "tools/project.json": "{}",
            "tools/shared/codometer.workspace.ts/index.ts": "",
          },
          ["tools/project.json"],
        ),
      ).rejects.toThrow("which is not a file of the workspace.");
    });

    it("may be the workspace root, which keeps its own measure targets", async () => {
      expect.hasAssertions();

      const targets = await infer(
        {
          "codometer.config.ts": CONFIGURATION,
          "package.json": '{"nx":{}}',
          "tools/shared/codometer.workspace.ts": "",
        },
        ["package.json"],
      );

      expect(targets.get(".")?.["codometer-compare"]?.options).toStrictEqual({
        config: "tools/shared/codometer.workspace.ts",
      });
      expect(targets.get(".")).toHaveProperty("codometer-measure");
    });

    it.each([
      ["at the root, without a root project", "codometer.workspace.ts"],
      ["in a plain folder", "tools/shared/codometer.workspace.ts"],
    ])(
      "infers the projects' own targets alone for a configuration %s",
      async (_place, configurationPath) => {
        expect.hasAssertions();

        const { root } = build({
          "alpha/codometer.config.ts": CONFIGURATION,
          "alpha/project.json": "{}",
          [configurationPath]: "",
        });
        const targets = await service.inferTargets({
          options: { ...OPTIONS, configurationPath },
          projectFiles: ["alpha/project.json"],
          workspaceRoot: root,
        });

        expect([...targets.keys()]).toStrictEqual(["alpha"]);
        expect(
          targets.get("alpha")?.["codometer-compare"]?.options,
        ).toStrictEqual({
          config: configurationPath,
          projectDirectory: "alpha",
        });
      },
    );

    it("may be a project declared by a package.json alone", async () => {
      expect.hasAssertions();

      const targets = await infer(
        {
          "package.json": '{"workspaces":["tools"]}',
          "tools/package.json": '{"name":"tools"}',
          "tools/shared/codometer.workspace.ts": "",
        },
        ["tools/package.json"],
      );

      expect(Object.keys(targets.get("tools") ?? {})).toStrictEqual([
        "codometer-compare",
      ]);
    });

    it("finds its project though Nx names the plugin only others", async () => {
      expect.hasAssertions();

      const targets = await infer(
        {
          "package.json": '{"nx":{}}',
          "tools/project.json": "{}",
          "tools/shared/codometer.workspace.ts": "",
        },
        ["package.json"],
      );

      expect([...targets.keys()]).toStrictEqual(["tools"]);
    });

    it("fails the graph when the configuration path names no file", async () => {
      expect.hasAssertions();

      await expect(
        infer({ "tools/project.json": "{}" }, ["tools/project.json"]),
      ).rejects.toThrow(
        'The plugin option configurationPath names "tools/shared/codometer.workspace.ts", which is not a file of the workspace.',
      );
    });
  });
});
