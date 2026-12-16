import { RunService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ValidateCommand } from "./validate.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { ValidatedRun } from "@conformetry/core";

const CONFIGURATION_PATH = "configuration/ic-suite/conformetry.config.ts";

const PASSED: ValidatedRun = {
  checkedCount: 2,
  failed: false,
  failedCount: 0,
  failureMessage: undefined,
  kind: "validated",
  report: "All checked files conform.",
  unmatchedCount: 0,
};

/**
 * The run is mocked here; its behavior is tested in `@conformetry/core`, and
 * `main.integration.test.ts` compiles the real graph.
 */
describe(ValidateCommand, () => {
  let command: ValidateCommand;
  let configurationService: ConfigurationService;
  let runService: RunService;
  let commandLogger: BuiltTestingModule<ValidateCommand>["logger"];

  let readExitCode: ReturnType<typeof captureExitCode>;

  beforeAll(async () => {
    const built = await buildTestingModule(ValidateCommand, {
      mocks: [ConfigurationService, RunService],
    });

    command = built.instance;
    configurationService = built.mock(ConfigurationService);
    runService = built.mock(RunService);
    commandLogger = built.logger;
  });

  // The shared setup clears every mock before each test, so the return values
  // are re-applied here rather than alongside the module.
  beforeEach(() => {
    readExitCode = captureExitCode();
    captureOutput();
    vi.mocked(runService.validate).mockResolvedValue(PASSED);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ValidateCommand, {
      mocks: [ConfigurationService, RunService],
    });

    expect(instance).toBeInstanceOf(ValidateCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ValidateCommand, {
      mocks: [ConfigurationService, RunService],
    });
  });

  describe("run", () => {
    it("hands the run every flag and the working directory", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        instances: ["tools/*"],
        languages: ["typescript"],
        templates: ["widget"],
        threshold: 0.9,
      });

      expect(runService.validate).toHaveBeenCalledWith({
        configurationPath: CONFIGURATION_PATH,
        instanceGlobs: ["tools/*"],
        languageNames: ["typescript"],
        templateNames: ["widget"],
        threshold: 0.9,
        workingDirectory: process.cwd(),
      });
    });

    // The report is a document for a reader, and the logger rejects any
    // message that does not open with an emoji and a verb — which every
    // report, success message included, does not.
    it("writes the report to stdout rather than through the logger", async () => {
      const output = captureOutput();

      await command.run([], { config: CONFIGURATION_PATH });

      expect(output.stdout()).toBe("All checked files conform.\n");
      expect(commandLogger.info).not.toHaveBeenCalledWith(
        expect.stringContaining("All checked files conform."),
      );
    });

    it("logs the outcome as a conventional message with the counts as data", async () => {
      await command.run([], { config: CONFIGURATION_PATH });

      expect(commandLogger.info).toHaveBeenCalledTimes(1);
      expect(commandLogger.info).toHaveBeenCalledWith(
        expect.stringMatching(/^👔 Validated /u),
        undefined,
        { count: 2, failedCount: 0, unmatchedCount: 0 },
      );
      expect(readExitCode()).toBeUndefined();
    });

    it("logs a debug entry marker naming the instance filter", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        instances: ["tools/*"],
      });

      expect(commandLogger.debug).toHaveBeenCalledWith(
        "🔍 Validating conformetry instances",
        undefined,
        { instanceFilter: ["tools/*"] },
      );
    });

    it("fails the command with the run's reason when an instance does not conform", async () => {
      vi.mocked(runService.validate).mockResolvedValue({
        ...PASSED,
        failed: true,
        failedCount: 1,
        failureMessage: "Validation failed: /w scored 75%.",
        unmatchedCount: 1,
      });

      await expect(
        command.run([], { config: CONFIGURATION_PATH }),
      ).rejects.toThrow("Validation failed: /w scored 75%.");
      expect(readExitCode()).toBe(1);
      expect(commandLogger.warn).toHaveBeenCalledWith(
        "⚠️ Rejected non-conforming instances",
        undefined,
        { failedCount: 1, unmatchedCount: 1 },
      );
    });

    // A narrowing that matches nothing must not read as a clean run.
    it("says nothing matched, without failing the command", async () => {
      const output = captureOutput();

      vi.mocked(runService.validate).mockResolvedValue({
        kind: "empty",
        message: "No instances belong to widget, so nothing was checked.\n",
        tagScopedNames: ["widget"],
        templateNames: ["widget"],
      });

      await command.run([], {
        config: CONFIGURATION_PATH,
        templates: ["widget"],
      });

      expect(output.stdout()).toBe(
        "No instances belong to widget, so nothing was checked.\n",
      );
      expect(commandLogger.info).toHaveBeenCalledWith(
        "🫙 Validated nothing",
        undefined,
        { tagScopedNames: ["widget"], templateNames: ["widget"] },
      );
      expect(readExitCode()).toBeUndefined();
    });

    it("reports a refused run and fails the command", async () => {
      vi.mocked(runService.validate).mockResolvedValue({
        kind: "rejected",
        rejection: {
          kind: "command-line",
          reasons: ['Unknown template "nope". Available: widget'],
        },
      });

      await expect(
        command.run([], { config: CONFIGURATION_PATH, templates: ["nope"] }),
      ).resolves.toBeUndefined();
      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the command line",
        undefined,
        { reason: 'Unknown template "nope". Available: widget' },
      );
      expect(commandLogger.info).not.toHaveBeenCalled();
    });

    it("reports a refused configuration and fails the command", async () => {
      vi.mocked(runService.validate).mockResolvedValue({
        kind: "rejected",
        rejection: {
          kind: "configuration",
          reasons: [`${CONFIGURATION_PATH}: ENOENT: no such file`],
        },
      });

      await expect(
        command.run([], { config: CONFIGURATION_PATH }),
      ).resolves.toBeUndefined();
      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the configuration",
        undefined,
        { reason: `${CONFIGURATION_PATH}: ENOENT: no such file` },
      );
      expect(commandLogger.info).not.toHaveBeenCalled();
    });

    it("lets any other failure propagate without a log line", async () => {
      vi.mocked(runService.validate).mockRejectedValue(new Error("Boom."));

      await expect(
        command.run([], { config: CONFIGURATION_PATH }),
      ).rejects.toThrow("Boom.");
      expect(commandLogger.error).not.toHaveBeenCalled();
    });
  });

  describe("option parsing", () => {
    it("hands the --config value to the configuration layer's requirement", () => {
      vi.mocked(configurationService.requireConfigurationPath).mockReturnValue(
        "a.ts",
      );

      expect(command.parseConfig(" a.ts ")).toBe("a.ts");
      expect(
        configurationService.requireConfigurationPath,
      ).toHaveBeenCalledWith(" a.ts ", "the --config flag");
    });

    it("parses each option through the input service", () => {
      expect(command.parseConfig("path")).toBeDefined();
      expect(command.parseInstances("a,b")).toBeDefined();
      expect(command.parseLanguages("typescript")).toBeDefined();
      expect(command.parseTemplates("widget,gadget")).toBeDefined();
      expect(command.parseThreshold("0.9")).toBeDefined();
    });
  });
});
