import { readFile } from "node:fs/promises";
import path from "node:path";

import { BranchComparisonService } from "@codependix/core";
import { ComparisonReportService } from "@codependix/output";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FileChangesService, NxService } from "@codebase/processes";
import { captureOutput, useTemporaryDirectory } from "@codebase/testing";

import compareExecutor from "./executor";

import type { CompareExecutorOptions } from "../../modules/compare-task/compare-task.types";
import type { CapturedOutput } from "@codebase/testing";
import type { CodependixComparison } from "@codependix/interface";
import type { ExecutorContext } from "@nx/devkit";
import type { MockInstance } from "vitest";

vi.mock("../../modules/gate/gate-transpiler.utilities", () => ({
  registerTranspiler: (): (() => void) => vi.fn<() => void>(),
}));

/** A comparison that found nothing. */
const COMPARISON: CodependixComparison = {
  graphs: {
    fileImports: emptyGraph(),
    nestjsModules: emptyGraph(),
    nxProjects: emptyGraph(),
  },
  projectFiles: {},
  projects: { created: [], deleted: [] },
};

const CONTEXT: ExecutorContext = {
  cwd: "/workspace",
  isVerbose: false,
  nxJsonConfiguration: {},
  projectGraph: { dependencies: {}, nodes: {} },
  projectsConfigurations: { projects: {}, version: 2 },
  root: "/workspace",
  targetName: "codependix-compare",
};

const OPTIONS = { configuration: "codependix.config.ts" };

/** A graph that did not change. */
function emptyGraph(): CodependixComparison["graphs"]["nxProjects"] {
  return {
    created: [],
    cycles: { changed: [], created: [], deleted: [] },
    deleted: [],
  };
}

describe(compareExecutor, () => {
  const fixtureRoot = useTemporaryDirectory("codependix-compare-executor");
  let output: CapturedOutput;
  let compare: MockInstance<BranchComparisonService["compareReferences"]>;

  /** What a branch affects, and the project files it deleted. */
  const affect = (affected: string[], deleted: string[]): void => {
    vi.spyOn(NxService.prototype, "listAffected").mockReturnValue(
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
      configurationPath: "codependix.config.ts",
      head: undefined,
      projects: "packages/alpha",
      workingDirectory: "/workspace",
    });
    expect(output.stdout()).toContain("No dependencies changed.");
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

  it("compares every affected project, and the folders projects left", async () => {
    affect(["packages/app"], ["packages/gone/project.json"]);

    await run({ ...OPTIONS, head: "HEAD" });

    expect(compare).toHaveBeenCalledExactlyOnceWith({
      base: "origin/main",
      configurationPath: "codependix.config.ts",
      formerDirectories: ["packages/gone"],
      head: "HEAD",
      projects: "packages/app",
      workingDirectory: "/workspace",
    });
  });

  it("names no project when the branch only deleted one", async () => {
    affect([], ["packages/gone/project.json"]);

    await run(OPTIONS);

    expect(compare).toHaveBeenCalledWith(
      expect.objectContaining({
        formerDirectories: ["packages/gone"],
        projects: undefined,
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
