import { createMock } from "@golevelup/ts-vitest";
import { createTree } from "nx/src/generators/testing-utils/create-tree";
import { beforeEach, describe, expect, it, vi } from "vitest";

import conformetryPlugin, { runConformetryGenerator } from "../src/index";
import { resolvePluginService } from "../src/plugin-context.utilities";

import type { PluginService } from "../src/modules/plugin/plugin.service";
import type { CreateNodesContext } from "@nx/devkit";

// The plugin service compiles a NestJS graph and reads the workspace; what
// these entry points own is the shape Nx expects back from them.
vi.mock("../src/plugin-context.utilities", () => ({
  resolvePluginService: vi.fn(),
}));

const inferTargets = vi.fn<PluginService["inferTargets"]>();
const runGenerator = vi.fn<PluginService["runGenerator"]>();

const TARGET = {
  "conformetry-validate": {
    cache: true,
    executor: "@conformetry/nx:validate",
    options: {},
  },
};

const CONTEXT: CreateNodesContext = {
  nxJsonConfiguration: {},
  workspaceRoot: "/w",
};

/** Invokes the `createNodes` hook the way Nx does, with a batch of files. */
async function createNodes(
  projectConfigurationFiles: string[],
): Promise<unknown> {
  return await conformetryPlugin.createNodes[1](
    projectConfigurationFiles,
    {},
    CONTEXT,
  );
}

describe("conformetry plugin", () => {
  beforeEach(() => {
    inferTargets.mockResolvedValue(new Map([["packages/widgets", TARGET]]));
    runGenerator.mockResolvedValue(["packages/widgets/src/gears.ts"]);
    vi.mocked(resolvePluginService).mockResolvedValue(
      createMock<PluginService>({ inferTargets, runGenerator }),
    );
  });

  it("names itself the way the package is named", () => {
    expect(conformetryPlugin.name).toBe("@conformetry/nx");
  });

  describe("createNodes", () => {
    it("matches project descriptions only, never a configuration file name", () => {
      expect(conformetryPlugin.createNodes[0]).toBe(
        "**/{project.json,package.json}",
      );
    });

    it("attaches the inferred target to the project that holds instances", async () => {
      await expect(
        createNodes(["packages/widgets/project.json"]),
      ).resolves.toStrictEqual([
        [
          "packages/widgets/project.json",
          { projects: { "packages/widgets": { targets: TARGET } } },
        ],
      ]);
    });

    it("attaches it once to a folder holding both manifests", async () => {
      await expect(
        createNodes([
          "packages/widgets/package.json",
          "packages/widgets/project.json",
        ]),
      ).resolves.toHaveLength(1);
    });

    it("returns nothing for a project with no instances to validate", async () => {
      await expect(
        createNodes(["packages/other/project.json"]),
      ).resolves.toStrictEqual([]);
    });

    it("reads the configuration once for the whole batch", async () => {
      await createNodes([
        "packages/widgets/project.json",
        "packages/other/project.json",
      ]);

      expect(inferTargets).toHaveBeenCalledTimes(1);
    });
  });

  describe(runConformetryGenerator, () => {
    it("runs the named generator against the tree", async () => {
      const tree = createTree();
      const generatedFilePaths = await runConformetryGenerator({
        generatorName: "nestjs-service-module",
        options: { name: "gears" },
        tree,
      });

      expect(runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          generatorName: "nestjs-service-module",
          options: { name: "gears" },
        }),
      );
      expect(generatedFilePaths).toStrictEqual([
        "packages/widgets/src/gears.ts",
      ]);
    });

    it("runs with no options when the caller passes none", async () => {
      await runConformetryGenerator({
        generatorName: "nestjs-service-module",
        tree: createTree(),
      });

      expect(runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({ options: {} }),
      );
    });
  });
});
