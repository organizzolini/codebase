import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { OptionsService } from "../../modules/options/options.service";

import compareExecutor from "./executor";

import type { AffectedProjectsService } from "../../modules/affected-projects/affected-projects.service";
import type { BranchComparisonService } from "@callidescope/core";
import type { ConfigurationService } from "@callidescope/input";
import type { ComparisonReportService } from "@callidescope/output";
import type { CapturedOutput } from "@codebase/testing";
import type { ExecutorContext } from "@nx/devkit";

const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

const affectedProjectsService = createMock<AffectedProjectsService>();
const branchComparisonService = createMock<BranchComparisonService>();
const comparisonReportService = createMock<ComparisonReportService>();

vi.mock("../../plugin-context.utilities", () => ({
  resolveAffectedProjectsService: async (): Promise<AffectedProjectsService> =>
    await Promise.resolve(affectedProjectsService),
  resolveBranchComparisonService: async (): Promise<BranchComparisonService> =>
    await Promise.resolve(branchComparisonService),
  resolveComparisonReportService: async (): Promise<ComparisonReportService> =>
    await Promise.resolve(comparisonReportService),
  resolveOptionsService: async (): Promise<OptionsService> =>
    await Promise.resolve(
      new OptionsService(
        createMock<ConfigurationService>({
          requireConfigurationPath: (file: string | undefined): string =>
            file ?? "",
        }),
      ),
    ),
}));

const CONTEXT = createMock<ExecutorContext>({
  root: "/workspace",
  targetName: "callidescope-compare",
});

describe(compareExecutor, () => {
  let output: CapturedOutput;
  let directory: string;

  beforeEach(() => {
    vi.clearAllMocks();
    output = captureOutput();
    directory = mkdtempSync(path.join(tmpdir(), "compare-executor-"));
    comparisonReportService.render.mockReturnValue("**Call stacks**");
    affectedProjectsService.list.mockResolvedValue({
      base: "origin/main",
      directories: ["packages/alpha", "packages/beta"],
    });
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  it("compares the project its target belongs to, alone", async () => {
    await expect(
      compareExecutor(
        {
          base: 1_234_567,
          configuration: CONFIGURATION_PATH,
          head: 7_654_321,
          maximumCharacters: "500",
          projectDirectory: "packages/alpha",
        },
        CONTEXT,
      ),
    ).resolves.toStrictEqual({ success: true });
    expect(branchComparisonService.compareReferences).toHaveBeenCalledWith({
      base: "1234567",
      configurationPath: CONFIGURATION_PATH,
      directories: ["packages/alpha"],
      head: "7654321",
      workingDirectory: "/workspace",
    });
    expect(comparisonReportService.render).toHaveBeenCalledWith(
      expect.objectContaining({ maximumCharacters: 500 }),
    );
    expect(output.stdout()).toBe("**Call stacks**\n");
    expect(affectedProjectsService.list).not.toHaveBeenCalled();
  });

  it("compares every affected project at once, from the base it resolved", async () => {
    await compareExecutor({ configuration: CONFIGURATION_PATH }, CONTEXT);

    expect(affectedProjectsService.list).toHaveBeenCalledWith({
      base: undefined,
      configurationPath: CONFIGURATION_PATH,
      head: undefined,
      target: "callidescope-compare",
      workspaceRoot: "/workspace",
    });
    expect(branchComparisonService.compareReferences).toHaveBeenCalledWith(
      expect.objectContaining({
        base: "origin/main",
        directories: ["packages/alpha", "packages/beta"],
      }),
    );
  });

  it("says so when nothing changed", async () => {
    comparisonReportService.render.mockReturnValue("");

    await compareExecutor(
      { configuration: CONFIGURATION_PATH, projectDirectory: "packages/a" },
      CONTEXT,
    );

    expect(output.stdout()).toBe("No call stacks changed.\n");
  });

  it("writes the report to the output file instead", async () => {
    const file = path.join(directory, "comparison.md");

    await compareExecutor(
      { configuration: CONFIGURATION_PATH, output: file },
      CONTEXT,
    );

    expect(readFileSync(file, "utf8")).toBe("**Call stacks**\n");
    expect(output.stdout()).toBe("");
  });

  it.each([{ named: false }, { named: true }])(
    "says when no project is affected, with an output file: $named",
    async ({ named }) => {
      const file = path.join(directory, "comparison.md");
      affectedProjectsService.list.mockResolvedValue({
        base: "main",
        directories: [],
      });

      await expect(
        compareExecutor(
          {
            configuration: CONFIGURATION_PATH,
            ...(named ? { output: file } : {}),
          },
          CONTEXT,
        ),
      ).resolves.toStrictEqual({ success: true });
      expect(output.stdout()).toBe("No affected projects to compare.\n");
      expect(existsSync(file)).toBe(named);
      expect(branchComparisonService.compareReferences).not.toHaveBeenCalled();
    },
  );
});
