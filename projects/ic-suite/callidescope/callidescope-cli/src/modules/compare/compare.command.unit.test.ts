import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { BranchComparisonService } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { ComparisonReportService } from "@callidescope/output";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CompareCommand } from "./compare.command";

import type { CallidescopeComparison } from "@callidescope/interface";
import type { CapturedOutput } from "@codebase/testing";

const CONFIGURATION_PATH = "callidescope.config.ts";

const UNCHANGED: CallidescopeComparison = {
  created: [],
  deleted: [],
  unresolved: [],
  updated: [],
};

const CHANGED: CallidescopeComparison = {
  ...UNCHANGED,
  created: [
    {
      address: "a.ts#main",
      depth: { isLowerBound: false, value: 2 },
      projectName: "app",
    },
  ],
};

const MODULE_OPTIONS = {
  imports: [ConfigurationModule],
  mocks: [BranchComparisonService, ComparisonReportService],
};

describe(CompareCommand, () => {
  let command: CompareCommand;
  let built: Awaited<ReturnType<typeof buildTestingModule<CompareCommand>>>;
  let exitCode: ReturnType<typeof captureExitCode>;
  let output: CapturedOutput;
  let directory: string;

  beforeEach(async () => {
    exitCode = captureExitCode();
    output = captureOutput();
    directory = mkdtempSync(path.join(tmpdir(), "compare-command-"));
    built = await buildTestingModule(CompareCommand, MODULE_OPTIONS);
    command = built.instance;
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  /** Has the comparison find `comparison`, rendered as `markdown`. */
  function stubComparison(
    comparison: CallidescopeComparison,
    markdown: string | undefined,
  ): void {
    built
      .mock(BranchComparisonService)
      .compareReferences.mockResolvedValue(comparison);
    built.mock(ComparisonReportService).render.mockReturnValue(markdown);
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      CompareCommand,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(CompareCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(CompareCommand, MODULE_OPTIONS);
  });

  it("reads each flag", () => {
    expect(command.parseBase("main")).toBe("main");
    expect(command.parseHead("HEAD")).toBe("HEAD");
    expect(command.parseConfig(" a.ts ")).toBe("a.ts");
    expect(command.parseDirectories("a, b")).toStrictEqual(["a", "b"]);
    expect(command.parseMaximumCharacters("9")).toBe("9");
    expect(command.parseOutput("out.md")).toBe("out.md");
  });

  it("compares the refs from where it was started", async () => {
    stubComparison(UNCHANGED, "");

    await command.run([], {
      base: "main",
      config: CONFIGURATION_PATH,
      directories: ["a"],
      head: "HEAD",
    });

    expect(
      built.mock(BranchComparisonService).compareReferences,
    ).toHaveBeenCalledExactlyOnceWith({
      base: "main",
      configurationPath: CONFIGURATION_PATH,
      directories: ["a"],
      head: "HEAD",
      workingDirectory: process.cwd(),
    });
  });

  it("prints the report of what changed and passes", async () => {
    stubComparison(CHANGED, "**Call stacks:** 1 created");

    await command.run([], { config: CONFIGURATION_PATH });

    expect(output.stdout()).toBe("**Call stacks:** 1 created\n");
    expect(exitCode()).toBeUndefined();
  });

  it("says in one sentence that nothing changed", async () => {
    stubComparison(UNCHANGED, "");

    await command.run([], { config: CONFIGURATION_PATH });

    expect(output.stdout()).toBe("No call stacks changed.\n");
  });

  it.each([
    { destination: "standard output", named: false },
    { destination: "--output", named: true },
  ])(
    "fails a limit too small for any of the report, writing nothing to $destination",
    async ({ named }) => {
      const file = path.join(directory, "comparison.md");
      stubComparison(CHANGED, undefined);

      await command.run([], {
        config: CONFIGURATION_PATH,
        maximumCharacters: "1",
        ...(named ? { output: file } : {}),
      });

      expect(exitCode()).toBe(1);
      expect(output.stdout()).toBe("");
      expect(existsSync(file)).toBe(false);
      expect(built.logger.error).toHaveBeenCalledWith(
        "🔬 Failed to compare the call stacks",
        undefined,
        {
          reason:
            "--maximum-characters 1 is too small to hold any of the report.",
        },
      );
    },
  );

  it.each([
    ["the report", CHANGED, "report", "report\n"],
    ["nothing when nothing changed", UNCHANGED, "", ""],
  ])("writes %s to --output", async (_name, comparison, markdown, written) => {
    const file = path.join(directory, "comparison.md");
    stubComparison(comparison, markdown);

    await command.run([], { config: CONFIGURATION_PATH, output: file });

    expect(readFileSync(file, "utf8")).toBe(written);
    expect(output.stdout()).toBe("");
  });

  it("prints the report for an --output naming no file", async () => {
    stubComparison(CHANGED, "report");

    await command.run([], { config: CONFIGURATION_PATH, output: true });

    expect(output.stdout()).toBe("report\n");
  });

  it("hands the renderer the most characters asked for", async () => {
    stubComparison(CHANGED, "report");

    await command.run([], {
      config: CONFIGURATION_PATH,
      maximumCharacters: "500",
    });

    expect(
      built.mock(ComparisonReportService).render,
    ).toHaveBeenCalledExactlyOnceWith({
      comparison: CHANGED,
      maximumCharacters: 500,
    });
  });

  it.each(["many", "0", "1.5", ""])(
    "refuses %j as the most characters",
    async (maximumCharacters) => {
      stubComparison(CHANGED, "report");

      await command.run([], {
        config: CONFIGURATION_PATH,
        maximumCharacters,
      });

      expect(exitCode()).toBe(1);
      expect(output.stdout()).toBe("");
      expect(built.logger.error).toHaveBeenCalledWith(
        "🔬 Failed to compare the call stacks",
        undefined,
        { reason: expect.stringContaining("--maximum-characters") as string },
      );
    },
  );

  it.each([
    {
      name: "a positional argument",
      options: {},
      parameters: ["HEAD~3"],
      reason:
        "compare takes no arguments, so HEAD~3 is refused. Name the ref with --base.",
    },
    {
      name: "--directories naming none",
      options: { directories: [] },
      parameters: [],
      reason: "--directories names no directory.",
    },
    {
      name: "an --output in a folder that does not exist",
      options: { output: "/no-such-folder/comparison.md" },
      parameters: [],
      reason: "--output is in a folder that does not exist: /no-such-folder",
    },
  ])(
    "refuses $name before comparing",
    async ({ options, parameters, reason }) => {
      await command.run(parameters, {
        config: CONFIGURATION_PATH,
        ...options,
      });

      expect(exitCode()).toBe(1);
      expect(
        built.mock(BranchComparisonService).compareReferences,
      ).not.toHaveBeenCalled();
      expect(built.logger.error).toHaveBeenCalledWith(
        "🔬 Failed to compare the call stacks",
        undefined,
        { reason },
      );
    },
  );

  it.each([
    [new Error("no such ref"), "no such ref"],
    ["a string", "a string"],
  ])("fails with the reason alone for %s", async (error, reason) => {
    built
      .mock(BranchComparisonService)
      .compareReferences.mockRejectedValue(error);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(built.logger.error).toHaveBeenCalledWith(
      "🔬 Failed to compare the call stacks",
      undefined,
      { reason },
    );
  });
});
