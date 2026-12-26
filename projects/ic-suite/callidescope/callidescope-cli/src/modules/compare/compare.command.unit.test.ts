import { BranchComparisonService, NOTHING_CHANGED } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { ComparisonReportService } from "@callidescope/output";
import { beforeEach, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ComparisonDeliveryService } from "@codebase/processes";
import { captureExitCode } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CompareCommand } from "./compare.command";

const CONFIGURATION_PATH = "callidescope.config.ts";

const DESTINATION = { maximumCharacters: undefined, output: undefined };

const MODULE_OPTIONS = {
  imports: [ConfigurationModule],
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
    expect(command.parseConfig(" a.ts ")).toBe("a.ts");
    expect(command.parseDirectories("a, b")).toStrictEqual(["a", "b"]);
    expect(command.parseMaximumCharacters("9")).toBe("9");
    expect(command.parseOutput("out.md")).toBe("out.md");
  });

  it("compares the refs from where it was started, and passes", async () => {
    await command.run([], {
      base: "main",
      config: CONFIGURATION_PATH,
      directories: ["a"],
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
      configurationPath: CONFIGURATION_PATH,
      directories: ["a"],
      head: "HEAD",
      workingDirectory: process.cwd(),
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
    await command.run([], { config: CONFIGURATION_PATH, output: true });

    expect(
      built.mock(ComparisonDeliveryService).readDestination,
    ).toHaveBeenCalledExactlyOnceWith({
      maximumCharacters: undefined,
      output: undefined,
    });
  });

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
