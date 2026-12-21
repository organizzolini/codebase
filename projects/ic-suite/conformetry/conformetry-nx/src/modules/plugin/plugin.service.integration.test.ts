import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { FsTree } from "nx/src/generators/tree";
import { describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";

import { resolvePluginService } from "../../plugin-context.utilities";
import { bootstrapPlugin } from "../generator/bootstrap.utilities";

/** One generator per kind, each placing `<name>/<name>.md` in its scope folder. */
const GENERATORS = ["component", "module"].map((kind) => {
  return {
    description: `A ${kind} folder`,
    inputs: {
      name: { description: "Name in kebab-case", type: "string" },
      parent: {
        description: "Unit to nest under",
        optional: true,
        type: "string",
      },
      project: { description: "Project name", type: "string" },
    },
    instances: [{ patterns: [`src/${kind}s/*`], tags: ["type:application"] }],
    name: kind,
    templatePath: `templates/${kind}`,
  };
});

/** Hooks, which live inside components and other hooks. */
const HOOK_GENERATOR = {
  ...GENERATORS[0],
  instances: [
    {
      patterns: ["src/components/**/hooks/use-*"],
      tags: ["type:application"],
    },
  ],
  name: "hook",
  templatePath: "templates/hook",
};

/** Files added to an existing component: the file pattern makes each component a file instance too. */
const FILE_GENERATOR = {
  description: "A file in a component folder",
  inputs: {
    module: { description: "Component to add to", type: "string" },
    name: { description: "Name in kebab-case", type: "string" },
    project: { description: "Project name", type: "string" },
  },
  instances: [
    {
      patterns: ["src/components/*", "src/components/*/*.md"],
      tags: ["type:application"],
    },
  ],
  name: "file",
  templatePath: "templates/file",
};

/** A generator whose instances nest, through a recursive pattern. */
const NESTED_GENERATOR = {
  description: "A unit folder, nested or not",
  inputs: { name: { description: "Name in kebab-case", type: "string" } },
  instances: [
    { patterns: ["src/units/**/units/*"], tags: ["type:application"] },
  ],
  name: "unit",
  templatePath: "templates/unit",
};

describe("generating under a parent", () => {
  const readWorkspaceRoot = useTemporaryDirectory("nx-generate-parent");

  /** Writes a workspace with `events-calendar` as a top-level component and module. */
  async function writeWorkspace(
    workspaceRoot: string,
    generators: object[] = [FILE_GENERATOR, HOOK_GENERATOR, ...GENERATORS],
  ): Promise<void> {
    const files: Record<string, string> = {
      "app/project.json": JSON.stringify({
        name: "app",
        root: "app",
        tags: ["type:application"],
      }),
      "app/src/components/calendar-day/calendar-day.md": "# day\n",
      "app/src/components/card/card.md": "# card\n",
      "app/src/components/events-calendar/components/card/card.md": "# card\n",
      "app/src/components/events-calendar/events-calendar.md": "# calendar\n",
      "app/src/modules/events-calendar/events-calendar.md": "# calendar\n",
      ...(generators.includes(FILE_GENERATOR)
        ? {}
        : {
            "app/src/units/alpha/units/beta/beta.md":
              "# Beta\n\n## Usage\n\nSay hello to beta.\n",
            "templates/unit/{{nameKebabCase}}/{{nameKebabCase}}.md":
              "# {{namePascalCase}}\n\n## Usage\n\nSay hello to {{nameKebabCase}}.\n",
          }),
      "conformetry.config.json": JSON.stringify(generators),
      "nx.json": JSON.stringify({
        plugins: [
          {
            options: { configurationPath: "conformetry.config.json" },
            plugin: "@conformetry/nx",
          },
        ],
      }),
      // The parent is an optional input a template may name, so it renders
      // as empty when the caller leaves it out.
      "templates/component/{{nameKebabCase}}/{{nameKebabCase}}.md":
        "# x{{parent}}\n",
      "templates/file/{{nameKebabCase}}.md": "# file\n",
      "templates/hook/{{nameKebabCase}}/{{nameKebabCase}}.md": "# x\n",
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

  it("writes a hook under its parent component", async () => {
    await expect(
      generate("hook", {
        name: "use-day",
        parent: "events-calendar",
        project: "app",
      }),
    ).resolves.toStrictEqual([
      "app/src/components/events-calendar/hooks/use-day/use-day.md",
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

  it("writes at the top level when the optional parent is omitted", async () => {
    await expect(
      generate("component", { name: "day-cell", project: "app" }),
    ).resolves.toStrictEqual(["app/src/components/day-cell/day-cell.md"]);
  });

  it("adds a file to a component's own folder, not a folder inside it", async () => {
    await expect(
      generate("file", {
        module: "calendar-day",
        name: "notes",
        project: "app",
      }),
    ).resolves.toStrictEqual(["app/src/components/calendar-day/notes.md"]);
  });

  it("refuses an unknown parent, naming the scope root", async () => {
    await expect(
      generate("component", {
        name: "day-cell",
        parent: "missing",
        project: "app",
      }),
    ).rejects.toThrow("No unit named missing under app/src/components");
  });

  it("refuses a parent naming two units, listing both paths", async () => {
    await expect(
      generate("component", {
        name: "day-cell",
        parent: "card",
        project: "app",
      }),
    ).rejects.toThrow(
      "app/src/components/card, app/src/components/events-calendar/components/card",
    );
  });

  it("finds and scores an instance nested under a parent", async () => {
    const workspaceRoot = path.join(readWorkspaceRoot(), "nested");

    await writeWorkspace(workspaceRoot, [NESTED_GENERATOR]);

    const pluginService = await resolvePluginService();
    const result = await pluginService.runValidation({
      options: {},
      project: { name: "app", root: "app", tags: ["type:application"] },
      workspaceRoot,
    });

    expect(result.ok).toBe(true);

    // A drifted nested instance fails, so the first pass was a real score.
    await writeFile(
      path.join(workspaceRoot, "app/src/units/alpha/units/beta/beta.md"),
      "# Beta\n",
      "utf8",
    );

    const drifted = await pluginService.runValidation({
      options: {},
      project: { name: "app", root: "app", tags: ["type:application"] },
      workspaceRoot,
    });

    expect(drifted.ok).toBe(false);
    expect(drifted.report).toContain("app/src/units/alpha/units/beta");
  });
});
