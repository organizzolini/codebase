import { BranchComparisonService, NOTHING_CHANGED } from "@coinagerie/core";
import { ComparisonReportService } from "@coinagerie/output";
import { beforeEach, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ComparisonDeliveryService } from "@codebase/processes";
import { captureExitCode } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CompareCommand } from "./compare.command";

const PROJECT_CONFIGURATION = "coinagerie.config.ts";

const OPTIONS = { projectConfigurationPath: PROJECT_CONFIGURATION };

const DESTINATION = { maximumCharacters: 500, output: "out.md" };

const COMPARISON = { created: [], deleted: [], moved: [], redefined: [] };

const MODULE_OPTIONS = {
  mocks: [
    BranchComparisonService,
    ComparisonDeliveryService,
    ComparisonReportService,
  ],
};

describe(CompareCommand, () => {
  let command: CompareCommand;
  let built: Awaited<ReturnType<typeof buildTestingModule<CompareCommand>>>;
  let exitCode: ReturnType<typeof captureExitCode>;

  beforeEach(async () => {
    exitCode = captureExitCode();
    built = await buildTestingModule(CompareCommand, MODULE_OPTIONS);
    command = built.instance;
    built
      .mock(ComparisonDeliveryService)
      .readDestination.mockReturnValue(DESTINATION);
    built
      .mock(BranchComparisonService)
      .compareReferences.mockResolvedValue(COMPARISON);
    built.mock(ComparisonReportService).render.mockReturnValue("report");
  });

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
    expect(command.parseMaximumCharacters("9")).toBe("9");
    expect(command.parseOutput("out.md")).toBe("out.md");
    expect(command.parseProjectConfigurationPath("a.ts")).toBe("a.ts");
  });

  it("compares the refs from where it was started, and passes", async () => {
    await command.run(["a", "b"], {
      ...OPTIONS,
      base: "main",
      head: "HEAD",
      maximumCharacters: "500",
      output: "out.md",
    });

    expect(
      built.mock(ComparisonDeliveryService).readDestination,
    ).toHaveBeenCalledExactlyOnceWith({
      maximumCharacters: "500",
      output: "out.md",
    });
    expect(
      built.mock(BranchComparisonService).compareReferences,
    ).toHaveBeenCalledExactlyOnceWith({
      base: "main",
      directories: ["a", "b"],
      head: "HEAD",
      projectConfigurationPath: PROJECT_CONFIGURATION,
      workingDirectory: process.cwd(),
    });
    expect(
      built.mock(ComparisonReportService).render,
    ).toHaveBeenCalledExactlyOnceWith({
      comparison: COMPARISON,
      maximumCharacters: 500,
    });
    expect(
      built.mock(ComparisonDeliveryService).deliver,
    ).toHaveBeenCalledExactlyOnceWith({
      destination: DESTINATION,
      markdown: "report",
      nothingChanged: NOTHING_CHANGED,
    });
    expect(exitCode()).toBeUndefined();
  });

  it("names no file for an --output naming none", async () => {
    await command.run([], { ...OPTIONS, output: true });

    expect(
      built.mock(ComparisonDeliveryService).readDestination,
    ).toHaveBeenCalledExactlyOnceWith({
      maximumCharacters: undefined,
      output: undefined,
    });
  });

  it.each([
    [new Error("no such ref"), "no such ref"],
    ["a string", "a string"],
  ])("fails with the reason alone for %s", async (error, reason) => {
    built
      .mock(BranchComparisonService)
      .compareReferences.mockRejectedValue(error);

    await command.run([], OPTIONS);

    expect(exitCode()).toBe(1);
    expect(built.logger.error).toHaveBeenCalledWith(
      "🪙 Failed to compare the vocabulary",
      undefined,
      { reason },
    );
  });
});
