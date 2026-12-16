import { RunService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TemplatesCommand } from "./templates.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";

const CONFIGURATION_PATH = "configuration/ic-suite/conformetry.config.ts";

/** Standard output collected during one test. */
const output: string[] = [];

/**
 * The run is mocked here; its behavior is tested in `@conformetry/core`, and
 * `main.integration.test.ts` compiles the real graph.
 */
describe(TemplatesCommand, () => {
  let command: TemplatesCommand;
  let configurationService: ConfigurationService;
  let runService: RunService;
  let commandLogger: BuiltTestingModule<TemplatesCommand>["logger"];

  let readExitCode: ReturnType<typeof captureExitCode>;

  beforeAll(async () => {
    const built = await buildTestingModule(TemplatesCommand, {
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
    output.length = 0;
    vi.spyOn(console, "info").mockImplementation((...data: unknown[]) => {
      output.push(data.map(String).join(" "));
    });
    vi.mocked(runService.listTemplates).mockResolvedValue("the listing");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TemplatesCommand, {
      mocks: [ConfigurationService, RunService],
    });

    expect(instance).toBeInstanceOf(TemplatesCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(TemplatesCommand, {
      mocks: [ConfigurationService, RunService],
    });
  });

  describe("run", () => {
    it("hands the run its filter, format and the working directory", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        instances: ["packages/*"],
        json: true,
      });

      expect(runService.listTemplates).toHaveBeenCalledWith({
        configurationPath: CONFIGURATION_PATH,
        instancePatterns: ["packages/*"],
        json: true,
        workingDirectory: process.cwd(),
      });
    });

    it("writes the listing to standard output", async () => {
      await command.run([], { config: CONFIGURATION_PATH });

      expect(output).toStrictEqual(["the listing"]);
    });

    // The shared logger asserts every message opens with an emoji and a verb,
    // which is why program output goes around it.
    it("writes program output without going through the logger", async () => {
      await command.run([], { config: CONFIGURATION_PATH });

      expect(commandLogger.info).not.toHaveBeenCalled();
      expect(readExitCode()).toBeUndefined();
    });

    it("logs a debug entry marker naming the filter", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        instances: ["packages/*"],
      });

      expect(commandLogger.debug).toHaveBeenCalledWith(
        "📋 Listing conformetry templates",
        undefined,
        { instanceFilter: ["packages/*"] },
      );
    });

    it("reports a refused configuration, writes no listing, and fails", async () => {
      vi.mocked(runService.listTemplates).mockResolvedValue({
        kind: "rejected",
        rejection: { kind: "configuration", reasons: ["ENOENT"] },
      });

      await command.run([], { config: CONFIGURATION_PATH });

      expect(output).toStrictEqual([]);
      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the configuration",
        undefined,
        { reason: "ENOENT" },
      );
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
      expect(command.parseJson()).toBe(true);
      expect(command.parseConfig("path")).toBeDefined();
      expect(command.parseInstances("a,b")).toBeDefined();
    });
  });
});
