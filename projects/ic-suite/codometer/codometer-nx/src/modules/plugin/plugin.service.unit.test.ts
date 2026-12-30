import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { WorkspaceProjectService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../testing/fake-workspace";
import { OptionsService } from "../options/options.service";

import { PluginService } from "./plugin.service";

import type { FakeWorkspace } from "../../../testing/fake-workspace";
import type { InferredTargets } from "./plugin.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the PluginService is built with. */
const DEPENDENCIES = {
  providers: [OptionsService, WorkspaceProjectService],
} satisfies TestingModuleOptions;

/** The registration every case runs with. */
const OPTIONS = { projectConfigurationPath: "codometer.config.ts" };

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
    it("gives a target to each project that holds the configuration, and to no other", () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/codometer.config.ts": "",
        "packages/alpha/project.json": "{}",
        "packages/beta/codometer.config.ts": "",
        "packages/beta/package.json": '{"name":"beta"}',
        "packages/gamma/project.json": "{}",
      });

      const targets = service.inferTargets({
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

    it("looks for the configuration only at the configured path", () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/codometer.config.ts": "",
        "packages/alpha/project.json": "{}",
        "packages/beta/configuration/codometer.config.ts": "",
        "packages/beta/project.json": "{}",
      });

      const targets = service.inferTargets({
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

    it("gives the workspace root a target when the root holds the configuration", () => {
      expect.hasAssertions();

      const { root } = build({
        "codometer.config.ts": "",
        "package.json": '{"name":"root"}',
      });

      expect([
        ...service
          .inferTargets({
            options: OPTIONS,
            projectFiles: ["package.json"],
            workspaceRoot: root,
          })
          .keys(),
      ]).toStrictEqual(["."]);
    });

    it("gives no target to a configuration in a folder that is no project", () => {
      expect.hasAssertions();

      const { root } = build({
        "fixtures/sample/codometer.config.ts": "",
        "fixtures/sample/package.json": "{}",
      });

      expect(
        service.inferTargets({
          options: OPTIONS,
          projectFiles: ["fixtures/sample/package.json"],
          workspaceRoot: root,
        }).size,
      ).toBe(0);
    });

    it.each([
      ["a package.json without a name", "{}"],
      ["a package.json that is not JSON", "not json"],
      ["a package.json holding a non-object", "7"],
      ["a package.json with a blank name", '{"name":""}'],
    ])(
      "gives no target to a folder holding only %s",
      (_description, manifest) => {
        expect.hasAssertions();

        const { root } = build({
          "packages/alpha/codometer.config.ts": "",
          "packages/alpha/package.json": manifest,
        });

        expect(
          service.inferTargets({
            options: OPTIONS,
            projectFiles: ["packages/alpha/package.json"],
            workspaceRoot: root,
          }).size,
        ).toBe(0);
      },
    );

    it("gives a project holding two manifests one set of targets", () => {
      expect.hasAssertions();

      const { root } = build({
        "packages/alpha/codometer.config.ts": "",
        "packages/alpha/package.json": '{"name":"alpha"}',
        "packages/alpha/project.json": "{}",
      });

      expect(
        service.inferTargets({
          options: OPTIONS,
          projectFiles: [
            "packages/alpha/package.json",
            "packages/alpha/project.json",
          ],
          workspaceRoot: root,
        }).size,
      ).toBe(1);
    });

    it("infers nothing when Nx matched no project", () => {
      expect.hasAssertions();

      expect(
        service.inferTargets({
          options: OPTIONS,
          projectFiles: [],
          workspaceRoot: build({}).root,
        }).size,
      ).toBe(0);
    });

    it("refuses a registration that names no configuration path", () => {
      expect.hasAssertions();

      expect(() =>
        service.inferTargets({
          options: {},
          projectFiles: [],
          workspaceRoot: build({}).root,
        }),
      ).toThrow("projectConfigurationPath is required");
    });

    /** Infers the targets of one project holding the configuration. */
    function inferAlpha(
      options: Record<string, unknown> = OPTIONS,
    ): InferredTargets | undefined {
      const { root } = build({
        "codometer.workspace.ts": "",
        "packages/alpha/codometer.config.ts": "",
        "packages/alpha/configuration/codometer.config.ts": "",
        "packages/alpha/project.json": "{}",
        "project.json": "{}",
        "tools/codometer.ts": "",
      });

      return service
        .inferTargets({
          options,
          projectFiles: ["packages/alpha/project.json"],
          workspaceRoot: root,
        })
        .get("packages/alpha");
    }

    it("infers a source-only measure target that checks, needs no build and writes nothing", () => {
      expect.hasAssertions();

      expect(inferAlpha()?.["codometer-measure"]).toStrictEqual({
        cache: true,
        configurations: { check: {} },
        defaultConfiguration: "check",
        executor: "@codometer/nx:measure",
        inputs: ["default"],
        options: { check: "limits", config: "codometer.config.ts" },
        outputs: [],
      });
    });

    it("infers a build measure target that alone waits for the build, and keeps the report", () => {
      expect.hasAssertions();

      expect(inferAlpha()?.["codometer-measure-build"]).toStrictEqual({
        cache: true,
        configurations: {
          check: { check: "weigh" },
          write: { outputMarkdown: true },
        },
        defaultConfiguration: "check",
        dependsOn: ["build"],
        executor: "@codometer/nx:measure",
        inputs: [
          "production",
          "^production",
          "!{projectRoot}/codometer-report.json",
        ],
        options: { config: "codometer.config.ts", outputJson: true },
        outputs: [
          "{projectRoot}/codometer-report.json",
          "{projectRoot}/documentation/codometer.md",
        ],
      });
    });

    it("infers no compare target without a workspace configuration", () => {
      expect.hasAssertions();

      expect(Object.keys(inferAlpha() ?? {})).toStrictEqual([
        "codometer-measure-build",
        "codometer-measure",
      ]);
    });

    it("infers an uncached compare target of the project alone, waiting for nothing", () => {
      expect.hasAssertions();

      expect(
        inferAlpha({ ...OPTIONS, configurationPath: "tools/codometer.ts" })?.[
          "codometer-compare"
        ],
      ).toStrictEqual({
        cache: false,
        executor: "@codometer/nx:compare",
        options: {
          config: "tools/codometer.ts",
          projectDirectory: "packages/alpha",
        },
      });
    });

    it("adds every declared input after the ones it always names, to both measure targets", () => {
      expect.hasAssertions();

      const targets = inferAlpha({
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

    it("honors registered target names and configuration path", () => {
      expect.hasAssertions();

      const targets = inferAlpha({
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
    function infer(
      files: Record<string, string>,
      projectFiles: string[],
    ): Map<string, InferredTargets> {
      const { root } = build(files);

      return service.inferTargets({
        options: WORKSPACE_OPTIONS,
        projectFiles,
        workspaceRoot: root,
      });
    }

    it("gets a compare target of the whole repository, and nothing else", () => {
      expect.hasAssertions();

      const targets = infer(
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
      (_description, projectFiles) => {
        expect.hasAssertions();

        const targets = infer(
          {
            "package.json": '{"name":"root"}',
            "tools/project.json": "{}",
            "tools/shared/codometer.workspace.ts": "",
          },
          projectFiles,
        );

        expect([...targets.keys()]).toStrictEqual(["tools"]);
      },
    );

    it("reads a configuration path written with a leading ./", () => {
      expect.hasAssertions();

      const { root } = build({
        "tools/project.json": "{}",
        "tools/shared/codometer.workspace.ts": "",
      });
      const targets = service.inferTargets({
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

    it("fails the graph when the configuration path names a folder", () => {
      expect.hasAssertions();

      expect(() =>
        infer(
          {
            "tools/project.json": "{}",
            "tools/shared/codometer.workspace.ts/index.ts": "",
          },
          ["tools/project.json"],
        ),
      ).toThrow("which is not a file of the workspace.");
    });

    it("may be the workspace root, which keeps its own measure targets", () => {
      expect.hasAssertions();

      const targets = infer(
        {
          "codometer.config.ts": "",
          "package.json": '{"name":"root"}',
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
      (_place, configurationPath) => {
        expect.hasAssertions();

        const { root } = build({
          "alpha/codometer.config.ts": "",
          "alpha/project.json": "{}",
          [configurationPath]: "",
        });
        const targets = service.inferTargets({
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

    it("may be a project declared by a package.json alone", () => {
      expect.hasAssertions();

      const targets = infer(
        {
          "tools/package.json": '{"name":"tools"}',
          "tools/shared/codometer.workspace.ts": "",
        },
        ["tools/package.json"],
      );

      expect(Object.keys(targets.get("tools") ?? {})).toStrictEqual([
        "codometer-compare",
      ]);
    });

    it("finds its project though Nx names the plugin only others", () => {
      expect.hasAssertions();

      const targets = infer(
        {
          "package.json": '{"name":"root"}',
          "tools/project.json": "{}",
          "tools/shared/codometer.workspace.ts": "",
        },
        ["package.json"],
      );

      expect([...targets.keys()]).toStrictEqual(["tools"]);
    });

    it("fails the graph when the configuration path names no file", () => {
      expect.hasAssertions();

      expect(() =>
        infer({ "tools/project.json": "{}" }, ["tools/project.json"]),
      ).toThrow(
        'The plugin option configurationPath names "tools/shared/codometer.workspace.ts", which is not a file of the workspace.',
      );
    });
  });
});
