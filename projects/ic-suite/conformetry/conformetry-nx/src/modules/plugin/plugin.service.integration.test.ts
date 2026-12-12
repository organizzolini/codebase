import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { FsTree } from "nx/src/generators/tree";
import { describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";

import { bootstrapPlugin } from "../generator/bootstrap.utilities";

import { resolvePluginService } from "./plugin-context.utilities";

/** One generator per kind, each placing `<name>/<name>.md` in its scope folder. */
const GENERATORS = ["component", "module"].map((kind) => {
  return {
    description: `A ${kind} folder`,
    inputs: {
      name: { description: "Name in kebab-case", type: "string" },
      parent: { description: "Unit to nest under", type: "string" },
      project: { description: "Project name", type: "string" },
    },
    instances: [{ patterns: [`src/${kind}s/*`], tags: ["type:application"] }],
    name: kind,
    templatePath: `templates/${kind}`,
  };
});

describe("generating under a parent", () => {
  const readWorkspaceRoot = useTemporaryDirectory("nx-generate-parent");

  /** Writes a workspace with `events-calendar` as a top-level component and module. */
  async function writeWorkspace(workspaceRoot: string): Promise<void> {
    const files: Record<string, string> = {
      "app/project.json": JSON.stringify({
        name: "app",
        root: "app",
        tags: ["type:application"],
      }),
      "app/src/components/events-calendar/events-calendar.md": "# calendar\n",
      "app/src/modules/events-calendar/events-calendar.md": "# calendar\n",
      "conformetry.config.json": JSON.stringify(GENERATORS),
      "nx.json": JSON.stringify({
        plugins: [
          {
            options: { configurationPath: "conformetry.config.json" },
            plugin: "@conformetry/nx",
          },
        ],
      }),
      "templates/component/{{nameKebabCase}}/{{nameKebabCase}}.md": "# x\n",
      "templates/module/{{nameKebabCase}}/{{nameKebabCase}}.md": "# x\n",
    };

    for (const [relativePath, content] of Object.entries(files)) {
      const absolutePath = path.join(workspaceRoot, relativePath);

      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, content, "utf8");
    }

    await bootstrapPlugin(workspaceRoot);
  }

  /** Runs one generator against a fresh tree and returns the files it wrote. */
  async function generate(
    generatorName: string,
    options: Record<string, string>,
  ): Promise<string[]> {
    const workspaceRoot = readWorkspaceRoot();

    await writeWorkspace(workspaceRoot);

    const pluginService = await resolvePluginService();

    const generatedFilePaths = await pluginService.runGenerator({
      generatorName,
      options,
      tree: new FsTree(workspaceRoot, false),
      workspaceRoot,
    });

    return generatedFilePaths.map((filePath) => {
      return path.relative(workspaceRoot, filePath);
    });
  }

  it("writes a component under its parent component", async () => {
    await expect(
      generate("component", {
        name: "day-cell",
        parent: "events-calendar",
        project: "app",
      }),
    ).resolves.toStrictEqual([
      "app/src/components/events-calendar/components/day-cell/day-cell.md",
    ]);
  });

  it("writes a module under its parent module", async () => {
    await expect(
      generate("module", {
        name: "day-cell",
        parent: "events-calendar",
        project: "app",
      }),
    ).resolves.toStrictEqual([
      "app/src/modules/events-calendar/modules/day-cell/day-cell.md",
    ]);
  });
});
