import { writeFile } from "node:fs/promises";
import path from "node:path";

import { ConfigurationModule } from "@codometer/input";
import { logger } from "@nx/devkit";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ExecutionService, TaskOutputsService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../../../testing/fake-workspace";

import { WrittenFilesService } from "./written-files.service";

import type { FakeWorkspace } from "../../../../../testing/fake-workspace";
import type { WrittenFiles } from "./written-files.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the WrittenFilesService is built with. */
const DEPENDENCIES = {
  imports: [ConfigurationModule],
  providers: [ExecutionService, TaskOutputsService],
} satisfies TestingModuleOptions;

describe(WrittenFilesService, () => {
  let service: WrittenFilesService;
  let workspace: FakeWorkspace | undefined;

  /** What `packages/app` writes, its configuration's outputs written as source. */
  async function list(
    outputs: string,
    files: Record<string, string> = {},
  ): Promise<undefined | WrittenFiles> {
    workspace?.remove();
    workspace = createFakeWorkspace({
      ...files,
      "packages/app/codometer.config.mjs": `export default { format: "json", outputs: ${outputs} };`,
    });
    const [written] = await service.list({
      projectConfigurationPath: "codometer.config.mjs",
      projectRoots: ["packages/app"],
      workspaceRoot: workspace.root,
    });

    return written;
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      WrittenFilesService,
      DEPENDENCIES,
    ));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    workspace?.remove();
    workspace = undefined;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      WrittenFilesService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(WrittenFilesService);
  });

  it("reads both files, from the project's folder", async () => {
    await expect(
      list(
        '[{ path: "../../reports/app.json", type: "json" }, { path: "README.md", type: "markdown" }]',
      ),
    ).resolves.toStrictEqual({
      isRestorable: true,
      json: {
        output: {
          output: "{workspaceRoot}/reports/app.json",
          path: "reports/app.json",
        },
      },
      markdown: {
        output: {
          output: "{projectRoot}/README.md",
          path: "packages/app/README.md",
        },
      },
      projectRoot: "packages/app",
    });
  });

  it("leaves out a project with no configuration", async () => {
    workspace = createFakeWorkspace({ "packages/app/project.json": "{}" });

    await expect(
      service.list({
        projectConfigurationPath: "codometer.config.mjs",
        projectRoots: ["packages/app"],
        workspaceRoot: workspace.root,
      }),
    ).resolves.toStrictEqual([]);
  });

  it("finds nothing where nothing is configured", async () => {
    await expect(list("[]")).resolves.toStrictEqual({
      isRestorable: true,
      json: undefined,
      markdown: undefined,
      projectRoot: "packages/app",
    });
  });

  it.each([
    [
      "a report outside the workspace",
      '[{ path: "/elsewhere/a.json", type: "json" }]',
    ],
    [
      "markdown outside the workspace",
      '[{ path: "/elsewhere/a.md", type: "markdown" }]',
    ],
    [
      "markdown a function puts anywhere",
      '[{ type: "markdown", write: () => {} }]',
    ],
    ["markdown git ignores", '[{ path: "ignored.md", type: "markdown" }]'],
    ["markdown Nx ignores", '[{ path: "hidden.md", type: "markdown" }]'],
  ])("calls %s not restorable", async (_case, outputs) => {
    await expect(
      list(outputs, { ".gitignore": "ignored.md", ".nxignore": "hidden.md" }),
    ).resolves.toHaveProperty("isRestorable", false);
  });

  it("calls a report git ignores restorable, as each run writes it whole", async () => {
    await expect(
      list('[{ path: "report.json", type: "json" }]', {
        ".gitignore": "report.json",
      }),
    ).resolves.toHaveProperty("isRestorable", true);
  });

  it("sees an edited configuration in the same process", async () => {
    const outputs = '[{ path: "before.json", type: "json" }]';
    await list(outputs);
    const root = workspace?.root ?? "";
    await writeFile(
      path.join(root, "packages/app/codometer.config.mjs"),
      `export default { format: "json", outputs: ${outputs.replace("before", "after")} };`,
    );

    const [written] = await service.list({
      projectConfigurationPath: "codometer.config.mjs",
      projectRoots: ["packages/app"],
      workspaceRoot: root,
    });

    expect(written?.json?.output?.path).toBe("packages/app/after.json");
  });

  it("warns, and assumes both files, when a configuration cannot be read", async () => {
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);

    await expect(list("7")).resolves.toStrictEqual({
      isRestorable: false,
      json: { output: undefined },
      markdown: { output: undefined },
      projectRoot: "packages/app",
    });
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("packages/app"),
    );
  });

  it("warns, and trusts no markdown, when git cannot say what it ignores", async () => {
    vi.spyOn(TaskOutputsService.prototype, "listIgnored").mockReturnValue({
      files: new Set(["packages/app/README.md"]),
      problem: "spawn git ENOENT",
    });
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);

    await expect(
      list('[{ path: "README.md", type: "markdown" }]'),
    ).resolves.toHaveProperty("isRestorable", false);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("spawn git ENOENT"),
    );
  });
});
