import { ConfigurationService } from "@coinagerie/input";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ExecutionService, WorkspaceProjectService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../testing/fake-workspace";
import { OptionsService } from "../options/options.service";

import { IgnoredFilesService } from "./modules/ignored-files/ignored-files.service";
import { TargetsService } from "./modules/targets/targets.service";
import { PluginService } from "./plugin.service";

import type { FakeWorkspace } from "../../../testing/fake-workspace";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the PluginService is built with. */
const DEPENDENCIES = {
  providers: [
    ConfigurationService,
    ExecutionService,
    IgnoredFilesService,
    OptionsService,
    TargetsService,
    WorkspaceProjectService,
  ],
} satisfies TestingModuleOptions;

/** The registration every case runs with. */
const OPTIONS = { projectConfigurationPath: "coinagerie.config.ts" };

/** A configuration naming one glossary. */
const CONFIGURATION =
  'export default { outputs: [{ path: "GLOSSARY.md", type: "markdown" }] };';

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
        "packages/alpha/coinagerie.config.ts": "",
        "packages/alpha/project.json": "{}",
        "packages/beta/coinagerie.config.ts": "",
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
        "packages/alpha/coinagerie.config.ts": "",
        "packages/alpha/project.json": "{}",
        "packages/beta/configuration/coinagerie.config.ts": "",
        "packages/beta/project.json": "{}",
      });

      const targets = await service.inferTargets({
        options: {
          projectConfigurationPath: "configuration/coinagerie.config.ts",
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
        "coinagerie.config.ts": "",
        "package.json": '{"name":"root"}',
      });

      const inferred = await service.inferTargets({
        options: OPTIONS,
        projectFiles: ["package.json"],
        workspaceRoot: root,
      });
      expect([...inferred.keys()]).toStrictEqual(["."]);
    });

    it("gives no target to a configuration in a folder that is no project", async () => {
      expect.hasAssertions();

      const { root } = build({
        "fixtures/sample/coinagerie.config.ts": "",
        "fixtures/sample/package.json": "{}",
      });

      const inferred = await service.inferTargets({
        options: OPTIONS,
        projectFiles: ["fixtures/sample/package.json"],
        workspaceRoot: root,
      });
      expect(inferred.size).toBe(0);
    });

    it.each([
      ["a package.json without a name", "{}"],
      ["a package.json that is not JSON", "not json"],
      ["a package.json holding a non-object", "7"],
      ["a package.json with a blank name", '{"name":""}'],
    ])(
      "gives no target to a folder holding only %s",
      async (_description, manifest) => {
        expect.hasAssertions();

        const { root } = build({
          "packages/alpha/coinagerie.config.ts": "",
          "packages/alpha/package.json": manifest,
        });

        const inferred = await service.inferTargets({
          options: OPTIONS,
          projectFiles: ["packages/alpha/package.json"],
          workspaceRoot: root,
        });

        expect(inferred.size).toBe(0);
      },
    );

    it("gives a project holding two manifests one set of targets", async () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/coinagerie.config.ts": "",
        "packages/alpha/package.json": '{"name":"alpha"}',
        "packages/alpha/project.json": "{}",
      });

      const inferred = await service.inferTargets({
        options: OPTIONS,
        projectFiles: [
          "packages/alpha/package.json",
          "packages/alpha/project.json",
        ],
        workspaceRoot: root,
      });
      expect(inferred.size).toBe(1);
    });

    it("infers nothing when Nx matched no project", async () => {
      expect.hasAssertions();

      const inferred = await service.inferTargets({
        options: OPTIONS,
        projectFiles: [],
        workspaceRoot: build({}).root,
      });
      expect(inferred.size).toBe(0);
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

    it("infers a cached measure and an uncached compare onto the project", async () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/coinagerie.config.ts": CONFIGURATION,
        "packages/alpha/project.json": "{}",
      });
      const inferred = await service.inferTargets({
        options: OPTIONS,
        projectFiles: ["packages/alpha/project.json"],
        workspaceRoot: root,
      });
      const targets = inferred.get("packages/alpha");

      expect(targets).toStrictEqual({
        "coinagerie-compare": {
          cache: false,
          executor: "@coinagerie/nx:compare",
          options: {
            projectConfigurationPath: "coinagerie.config.ts",
            projectDirectory: "packages/alpha",
          },
        },
        "coinagerie-measure": {
          cache: true,
          configurations: { check: {}, write: { write: true } },
          defaultConfiguration: "check",
          executor: "@coinagerie/nx:measure",
          inputs: ["{projectRoot}/coinagerie.config.ts", "{projectRoot}/**/*"],
          options: { projectConfigurationPath: "coinagerie.config.ts" },
          outputs: ["{projectRoot}/GLOSSARY.md"],
        },
      });
    });

    it("compares every affected project from the one holding the workspace configuration", async () => {
      expect.hasAssertions();

      const { root } = build({
        "tools/coinagerie.config.ts": CONFIGURATION,
        "tools/project.json": "{}",
        "tools/shared/base/coinagerie.config.ts": "",
        "tools/shared/coinagerie.config.ts": CONFIGURATION,
        "tools/shared/project.json": "{}",
      });
      const targets = await service.inferTargets({
        options: {
          ...OPTIONS,
          configurationPath: "tools/shared/base/coinagerie.config.ts",
        },
        projectFiles: ["tools/project.json", "tools/shared/project.json"],
        workspaceRoot: root,
      });

      // The deepest project holding the path stands for the workspace.
      expect(
        targets.get("tools/shared")?.["coinagerie-compare"]?.options,
      ).toStrictEqual({
        projectConfigurationPath: "coinagerie.config.ts",
      });
      expect(
        targets.get("tools")?.["coinagerie-compare"]?.options,
      ).toHaveProperty("projectDirectory", "tools");
      expect(targets.get("tools/shared")?.["coinagerie-measure"]).toMatchObject(
        {
          cache: true,
          outputs: ["{projectRoot}/GLOSSARY.md"],
        },
      );
    });

    it.each([
      ["written with a leading ./", "./tools/shared.ts", "tools"],
      ["at the workspace root", "shared.ts", "."],
    ])(
      "finds the project of a workspace configuration %s",
      async (_place, configurationPath, project) => {
        expect.hasAssertions();

        const { root } = build({
          "coinagerie.config.ts": "",
          "project.json": "{}",
          "shared.ts": "",
          "tools/coinagerie.config.ts": "",
          "tools/project.json": "{}",
          "tools/shared.ts": "",
        });
        const targets = await service.inferTargets({
          options: { ...OPTIONS, configurationPath },
          projectFiles: ["project.json", "tools/project.json"],
          workspaceRoot: root,
        });

        expect(
          targets.get(project)?.["coinagerie-compare"]?.options,
        ).not.toHaveProperty("projectDirectory");
      },
    );

    it("refuses a workspace configuration that names no file", async () => {
      expect.hasAssertions();

      await expect(
        service.inferTargets({
          options: { ...OPTIONS, configurationPath: "typo.ts" },
          projectFiles: [],
          workspaceRoot: build({}).root,
        }),
      ).rejects.toThrow('"typo.ts", which is not a file of the workspace');
    });

    it.each([
      ["at the root, without a root project", "shared.ts"],
      ["in a plain folder", "configuration/shared.ts"],
    ])(
      "infers the projects' own targets alone for a configuration %s",
      async (_place, configurationPath) => {
        expect.hasAssertions();

        const { root } = build({
          "configuration/shared.ts": "",
          "packages/alpha/coinagerie.config.ts": "",
          "packages/alpha/project.json": "{}",
          "shared.ts": "",
        });
        const targets = await service.inferTargets({
          options: { ...OPTIONS, configurationPath },
          projectFiles: ["packages/alpha/project.json"],
          workspaceRoot: root,
        });

        expect([...targets.keys()]).toStrictEqual(["packages/alpha"]);
        expect(
          targets.get("packages/alpha")?.["coinagerie-compare"]?.options,
        ).toHaveProperty("projectDirectory", "packages/alpha");
      },
    );

    it.each([
      ["project.json", "{}"],
      ["package.json", '{"name":"tools"}'],
    ])(
      "gives a shared file's project without a configuration, declared by %s, the workspace comparison alone",
      async (manifest, contents) => {
        expect.hasAssertions();

        const { root } = build({
          [`tools/${manifest}`]: contents,
          "packages/alpha/coinagerie.config.ts": "",
          "packages/alpha/project.json": "{}",
          "tools/shared.ts": "",
        });
        const targets = await service.inferTargets({
          options: { ...OPTIONS, configurationPath: "tools/shared.ts" },
          projectFiles: ["packages/alpha/project.json", `tools/${manifest}`],
          workspaceRoot: root,
        });

        expect(targets.get("tools")).toStrictEqual({
          "coinagerie-compare": {
            cache: false,
            executor: "@coinagerie/nx:compare",
            options: { projectConfigurationPath: "coinagerie.config.ts" },
          },
        });
      },
    );

    it("leaves uncached only the measure whose glossary git ignores, asking git once", async () => {
      expect.hasAssertions();

      const { root } = build({
        ".gitignore": "ignored.md\n",
        "packages/alpha/coinagerie.config.ts": CONFIGURATION.replace(
          "GLOSSARY.md",
          "ignored.md",
        ),
        "packages/alpha/project.json": "{}",
        "packages/beta/coinagerie.config.ts": CONFIGURATION,
        "packages/beta/project.json": "{}",
      });
      const execute = vi.spyOn(ExecutionService.prototype, "execute");

      const targets = await service.inferTargets({
        options: OPTIONS,
        projectFiles: [
          "packages/alpha/project.json",
          "packages/beta/project.json",
        ],
        workspaceRoot: root,
      });

      expect(execute).toHaveBeenCalledTimes(1);
      expect(
        targets.get("packages/alpha")?.["coinagerie-measure"],
      ).toMatchObject({
        cache: false,
        outputs: ["{projectRoot}/ignored.md"],
      });
      expect(
        targets.get("packages/beta")?.["coinagerie-measure"],
      ).toMatchObject({
        cache: true,
        outputs: ["{projectRoot}/GLOSSARY.md"],
      });
    });

    it("names the configured configuration and every file the project holds as cache inputs", async () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/configuration/coinagerie.config.ts": "",
        "packages/alpha/project.json": "{}",
      });
      const inferred = await service.inferTargets({
        options: {
          projectConfigurationPath: "configuration/coinagerie.config.ts",
        },
        projectFiles: ["packages/alpha/project.json"],
        workspaceRoot: root,
      });
      const inputs =
        inferred.get("packages/alpha")?.["coinagerie-measure"]?.inputs;

      expect(inputs).toStrictEqual([
        "{projectRoot}/configuration/coinagerie.config.ts",
        "{projectRoot}/**/*",
      ]);
    });

    it("adds every declared input after the ones it always names", async () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/coinagerie.config.ts": "",
        "packages/alpha/project.json": "{}",
      });
      const inferred = await service.inferTargets({
        options: {
          ...OPTIONS,
          inputs: ["{workspaceRoot}/GLOSSARY.md", "{workspaceRoot}/a/b.json"],
        },
        projectFiles: ["packages/alpha/project.json"],
        workspaceRoot: root,
      });
      const inputs =
        inferred.get("packages/alpha")?.["coinagerie-measure"]?.inputs;

      expect(inputs).toStrictEqual([
        "{projectRoot}/coinagerie.config.ts",
        "{projectRoot}/**/*",
        "{workspaceRoot}/GLOSSARY.md",
        "{workspaceRoot}/a/b.json",
      ]);
    });

    it("honors registered target names", async () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/coinagerie.config.ts": "",
        "packages/alpha/project.json": "{}",
      });
      const inferred = await service.inferTargets({
        options: {
          ...OPTIONS,
          compareTargetName: "drift",
          measureTargetName: "glossary",
        },
        projectFiles: ["packages/alpha/project.json"],
        workspaceRoot: root,
      });
      const targets = inferred.get("packages/alpha");

      expect(Object.keys(targets ?? {})).toStrictEqual(["drift", "glossary"]);
      expect(targets?.["glossary"]?.options).toStrictEqual({
        projectConfigurationPath: "coinagerie.config.ts",
      });
    });
  });
});
