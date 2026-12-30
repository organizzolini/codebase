import { readFile } from "node:fs/promises";
import path from "node:path";

import { BranchComparisonService } from "@coinagerie/core";
import { ComparisonReportService } from "@coinagerie/output";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FileChangesService, NxService } from "@codebase/processes";
import {
  captureOutput,
  useTemporaryDirectory,
  writeFileTree,
} from "@codebase/testing";

import compareExecutor from "./executor";

import type { CompareExecutorOptions } from "../../modules/compare-task/compare-task.types";
import type { CapturedOutput } from "@codebase/testing";
import type { CoinagerieComparison } from "@coinagerie/interface";
import type { ExecutorContext } from "@nx/devkit";
import type { MockInstance } from "vitest";

/** A comparison that found nothing. */
const COMPARISON: CoinagerieComparison = {
  created: [],
  deleted: [],
  moved: [],
  redefined: [],
};

const CONTEXT: ExecutorContext = {
  cwd: "/workspace",
  isVerbose: false,
  nxJsonConfiguration: {},
  projectGraph: { dependencies: {}, nodes: {} },
  projectsConfigurations: { projects: {}, version: 2 },
  root: "/workspace",
  targetName: "coinagerie-compare",
};

const OPTIONS = { projectConfigurationPath: "coinagerie.config.ts" };

describe(compareExecutor, () => {
  const fixtureRoot = useTemporaryDirectory("coinagerie-compare-executor");
  let output: CapturedOutput;
  let compare: MockInstance<BranchComparisonService["compareReferences"]>;
  let listAffected: MockInstance<NxService["listAffected"]>;

  /** What a branch affects, and the files it deleted. */
  const affect = (affected: string[], deleted: string[]): void => {
    listAffected.mockReturnValue(
      affected.map((directory) => ({ directory, name: directory })),
    );
    vi.spyOn(FileChangesService.prototype, "list").mockReturnValue({
      added: [],
      base: "origin/main",
      deleted,
      modified: [],
    });
  };

  const run = async (
    options: CompareExecutorOptions,
    context = CONTEXT,
  ): Promise<{ success: boolean }> => compareExecutor(options, context);

  beforeEach(() => {
    output = captureOutput();
    listAffected = vi.spyOn(NxService.prototype, "listAffected");
    compare = vi
      .spyOn(BranchComparisonService.prototype, "compareReferences")
      .mockResolvedValue(COMPARISON);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("compares its own project alone, printing what changed", async () => {
    await expect(
      run({ ...OPTIONS, base: 12, projectDirectory: "packages/alpha" }),
    ).resolves.toStrictEqual({ success: true });

    expect(compare).toHaveBeenCalledExactlyOnceWith({
      base: "12",
      directories: ["packages/alpha"],
      head: undefined,
      projectConfigurationPath: "coinagerie.config.ts",
      workingDirectory: "/workspace",
    });
    expect(listAffected).not.toHaveBeenCalled();
    expect(output.stdout()).toContain("No words changed.");
  });

  it.each([
    { expected: "develop", options: {}, title: "the workspace's own" },
    {
      expected: "release",
      options: { base: "release" },
      title: "the one named",
    },
  ])("compares with $title base", async ({ expected, options }) => {
    affect(["packages/app"], []);
    const context = {
      ...CONTEXT,
      nxJsonConfiguration: { defaultBase: "develop" },
    };

    await run({ ...OPTIONS, ...options }, context);
    await run(
      { ...OPTIONS, ...options, projectDirectory: "packages/alpha" },
      context,
    );

    expect(FileChangesService.prototype.list).toHaveBeenCalledWith(
      expect.objectContaining({ base: expected }),
    );
    expect(compare).toHaveBeenLastCalledWith(
      expect.objectContaining({ base: expected }),
    );
  });

  it("compares every affected project, and the folders that lost a configuration", async () => {
    const root = fixtureRoot();
    writeFileTree(root, { "packages/app/coinagerie.config.ts": "" });
    affect(
      ["packages/app"],
      [
        "packages/gone/coinagerie.config.ts",
        "packages/gone/project.json",
        "coinagerie.config.ts",
        "packages/kept/old-coinagerie.config.ts",
      ],
    );

    await run({ ...OPTIONS, head: "HEAD" }, { ...CONTEXT, root });

    expect(listAffected).toHaveBeenCalledExactlyOnceWith({
      base: "origin/main",
      head: "HEAD",
      target: "coinagerie-compare",
    });
    expect(compare).toHaveBeenCalledExactlyOnceWith({
      base: "origin/main",
      directories: ["packages/app"],
      formerDirectories: [".", "packages/gone"],
      head: "HEAD",
      projectConfigurationPath: "coinagerie.config.ts",
      workingDirectory: root,
    });
  });

  it("finds a deleted configuration at a path written from the folder", async () => {
    affect([], ["packages/gone/configuration/coinagerie.config.ts"]);

    await run({
      projectConfigurationPath: "./configuration/coinagerie.config.ts",
    });

    expect(compare).toHaveBeenCalledWith(
      expect.objectContaining({
        directories: [],
        formerDirectories: ["packages/gone"],
      }),
    );
  });

  it("says so, and passes, when no project is affected", async () => {
    affect([], []);
    const report = path.join(fixtureRoot(), "report.md");

    await expect(run({ ...OPTIONS, output: report })).resolves.toStrictEqual({
      success: true,
    });

    expect(compare).not.toHaveBeenCalled();
    expect(output.stdout()).toContain("No affected projects to compare.");
    await expect(readFile(report, "utf8")).resolves.toBe("");
  });

  it("writes the report to the output file", async () => {
    vi.spyOn(ComparisonReportService.prototype, "render").mockReturnValue(
      "## Changed",
    );
    const report = path.join(fixtureRoot(), "comparison.md");

    await run({
      ...OPTIONS,
      output: report,
      projectDirectory: "packages/alpha",
    });

    await expect(readFile(report, "utf8")).resolves.toBe("## Changed\n");
  });

  it("refuses a character limit that is no number before comparing", async () => {
    await expect(
      run({
        ...OPTIONS,
        maximumCharacters: "many",
        projectDirectory: "packages/alpha",
      }),
    ).rejects.toThrow("--maximum-characters");
    expect(compare).not.toHaveBeenCalled();
  });
});
