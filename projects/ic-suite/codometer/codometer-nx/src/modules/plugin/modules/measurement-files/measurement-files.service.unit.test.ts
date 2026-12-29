import { writeFile } from "node:fs/promises";
import path from "node:path";

import { InputsModule } from "@codometer/core";
import { ConfigurationModule } from "@codometer/input";
import { logger } from "@nx/devkit";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  ConfigurationSourcesModule,
  ExecutionService,
  TaskOutputsService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../../../testing/fake-workspace";
import { WeighedFilesService } from "../../../weighed-files/weighed-files.service";

import { MeasurementFilesService } from "./measurement-files.service";

import type { FakeWorkspace } from "../../../../../testing/fake-workspace";
import type { MeasurementFiles } from "./measurement-files.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the MeasurementFilesService is built with. */
const DEPENDENCIES = {
  imports: [ConfigurationModule, ConfigurationSourcesModule, InputsModule],
  providers: [ExecutionService, TaskOutputsService, WeighedFilesService],
} satisfies TestingModuleOptions;

describe(MeasurementFilesService, () => {
  let service: MeasurementFilesService;
  let workspace: FakeWorkspace | undefined;

  /** What `packages/app` reads and writes, its configuration's outputs written as source. */
  async function list(
    outputs: string,
    files: Record<string, string> = {},
    { imports = "", inputs = "[]" } = {},
  ): Promise<MeasurementFiles | undefined> {
    workspace?.remove();
    workspace = createFakeWorkspace({
      ...files,
      "packages/app/codometer.config.mjs": `${imports}export default { format: "json", inputs: ${inputs}, outputs: ${outputs} };`,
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
      MeasurementFilesService,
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
      MeasurementFilesService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(MeasurementFilesService);
  });

  it("reads both files, from the project's folder", async () => {
    await expect(
      list(
        '[{ path: "../../reports/app.json", type: "json" }, { path: "README.md", type: "markdown" }]',
      ),
    ).resolves.toStrictEqual({
      isRestorable: true,
      isTracked: true,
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
      sources: ["packages/app/codometer.config.mjs"],
      weighed: [],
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
      isTracked: true,
      json: undefined,
      markdown: undefined,
      projectRoot: "packages/app",
      sources: ["packages/app/codometer.config.mjs"],
      weighed: [],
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

  it("lists what the configuration imports, and what it weighs", async () => {
    await expect(
      list(
        "[]",
        { "shared/limits.mjs": "export const limits = [];" },
        {
          imports: 'import "../../shared/limits.mjs";',
          inputs:
            '[{ analyses: ["size"], directory: "../../dist", include: ["app/**"], name: "Out" }]',
        },
      ),
    ).resolves.toMatchObject({
      isRestorable: true,
      isTracked: true,
      sources: ["packages/app/codometer.config.mjs", "shared/limits.mjs"],
      weighed: ["dist/app/**"],
    });
  });

  it("trusts no source git ignores, nor what is weighed outside the workspace", async () => {
    await expect(
      list(
        "[]",
        { ".gitignore": "shared", "shared/limits.mjs": "" },
        {
          imports: 'import "../../shared/limits.mjs";',
          inputs:
            '[{ analyses: ["size"], directory: "../../..", include: ["a/**"], name: "Out" }]',
        },
      ),
    ).resolves.toMatchObject({
      isRestorable: false,
      isTracked: false,
      weighed: [],
    });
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
      isTracked: false,
      json: { output: undefined },
      markdown: { output: undefined },
      projectRoot: "packages/app",
      sources: [],
      weighed: [],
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
