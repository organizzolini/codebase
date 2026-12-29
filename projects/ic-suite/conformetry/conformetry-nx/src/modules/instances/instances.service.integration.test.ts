import { logger } from "@nx/devkit";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

import {
  bootstrapPlugin,
  resolvePluginService,
} from "../../plugin-context.utilities";

import type { RunValidationResult } from "../plugin/plugin.types";
import type { ProjectScope } from "./instances.types";

/** One template of a folder, and one of a file. */
const TEMPLATES = {
  "templates/file/{{nameKebabCase}}.md": "# {{namePascalCase}}\n\n## Usage\n",
  "templates/folder/{{nameKebabCase}}/{{nameKebabCase}}.md":
    "# {{namePascalCase}}\n\n## Usage\n",
};

const ROOT: ProjectScope = { name: "whole", root: ".", tags: [] };

describe("the project answering for an instance", () => {
  /** Writes a workspace with a root project, and emits its generators. */
  async function createWorkspace(
    files: Record<string, string>,
    options: { patterns: string[]; template: "file" | "folder" },
  ): Promise<string> {
    const workspaceRoot = createTemporaryDirectory("nx-holders");

    writeFileTree(workspaceRoot, {
      ...TEMPLATES,
      "conformetry.config.json": JSON.stringify({
        generators: [
          {
            instances: [{ patterns: options.patterns }],
            name: "hello",
            templatePath: `templates/${options.template}`,
          },
        ],
      }),
      "nx.json": JSON.stringify({
        plugins: [
          {
            options: { configurationPath: "conformetry.config.json" },
            plugin: "@conformetry/nx",
          },
        ],
      }),
      ...files,
    });
    await bootstrapPlugin(workspaceRoot);

    return workspaceRoot;
  }

  /** The folders given a target, for the manifests Nx would match. */
  async function infer(
    workspaceRoot: string,
    projectConfigurationFiles: string[],
  ): Promise<string[]> {
    const pluginService = await resolvePluginService();
    const targets = await pluginService.inferTargets({
      options: { configurationPath: "conformetry.config.json" },
      projectConfigurationFiles,
      workspaceRoot,
    });

    return [...targets.keys()];
  }

  async function validate(
    workspaceRoot: string,
    project: ProjectScope,
  ): Promise<RunValidationResult> {
    const pluginService = await resolvePluginService();

    return pluginService.runValidation({ options: {}, project, workspaceRoot });
  }

  beforeAll(() => {
    // The daemon would answer for this repository.
    vi.stubEnv("NX_DAEMON", "false");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is the one above a manifest Nx ignores", async () => {
    const workspaceRoot = await createWorkspace(
      {
        ".nxignore": "packages/a/fixtures\n",
        "packages/a/fixtures/f/instances/gears/gears.md": "# Gears\n",
        "packages/a/fixtures/f/project.json": '{"name":"f"}',
        "packages/a/project.json": '{"name":"a"}',
      },
      { patterns: ["packages/**/instances/*"], template: "folder" },
    );

    await expect(
      infer(workspaceRoot, ["packages/a/project.json"]),
    ).resolves.toStrictEqual(["packages/a"]);

    const { ok, report } = await validate(workspaceRoot, {
      name: "a",
      root: "packages/a",
      tags: [],
    });

    expect(report).toContain('Missing markdown heading: "Usage"');
    expect(ok).toBe(false);
  });

  it("is the one holding a file, not one whose folder shares its name", async () => {
    const workspaceRoot = await createWorkspace(
      {
        "notes/gears.md": "# Gears\n",
        "notes/gears/project.json": '{"name":"gears"}',
        "project.json": '{"name":"whole"}',
      },
      { patterns: ["notes/*.md"], template: "file" },
    );

    await expect(
      infer(workspaceRoot, ["notes/gears/project.json", "project.json"]),
    ).resolves.toStrictEqual(["."]);

    const { ok, report } = await validate(workspaceRoot, ROOT);

    expect(report).toContain('Missing markdown heading: "Usage"');
    expect(ok).toBe(false);
  });

  it("is said to be missing, for an instance no project holds", async () => {
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);
    const names = ["a", "b", "c", "d", "e", "f"];
    const workspaceRoot = await createWorkspace(
      {
        ...Object.fromEntries(
          names.map((name) => [`loose/instances/${name}/${name}.md`, "# X\n"]),
        ),
        "packages/a/instances/gears/gears.md": "# Gears\n\n## Usage\n",
        "packages/a/project.json": '{"name":"a"}',
      },
      { patterns: ["**/instances/*"], template: "folder" },
    );

    await expect(
      infer(workspaceRoot, ["packages/a/project.json"]),
    ).resolves.toStrictEqual(["packages/a"]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(
        /6 instances .*no project.*loose\/instances\/a, .*loose\/instances\/e and 1 more/u,
      ),
    );
  });

  it("is the one the registration leaves out, whose instances are named", async () => {
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);
    const workspaceRoot = await createWorkspace(
      {
        "packages/b/instances/gears/gears.md": "# Gears\n",
        "packages/b/project.json": '{"name":"b"}',
        "project.json": '{"name":"whole"}',
      },
      { patterns: ["**/instances/*"], template: "folder" },
    );

    // Nx hands over no manifest that the registration's `exclude` matches.
    await expect(infer(workspaceRoot, ["project.json"])).resolves.toStrictEqual(
      [],
    );
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/1 instance .*packages\/b\/instances\/gears/u),
    );
    await expect(validate(workspaceRoot, ROOT)).resolves.toMatchObject({
      report: expect.stringContaining("nothing was checked") as string,
    });
  });

  it("says nothing when every instance is held", async () => {
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);
    const workspaceRoot = await createWorkspace(
      {
        "instances/gears/gears.md": "# Gears\n\n## Usage\n",
        "project.json": '{"name":"whole"}',
      },
      { patterns: ["instances/*"], template: "folder" },
    );

    await infer(workspaceRoot, ["project.json"]);

    expect(warn).not.toHaveBeenCalled();
  });
});
