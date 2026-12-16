import {
  MissingDirectoryError,
  RemovedGeneratorOptionError,
  RunService,
  UnknownTemplateError,
} from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { InputError } from "@conformetry/interface";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GenerateCommand } from "./generate.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";

const CONFIGURATION_PATH = "configuration/ic-suite/conformetry.config.ts";

/**
 * The run is mocked here; its behavior is tested in `@conformetry/core`, and
 * `main.integration.test.ts` compiles the real graph.
 */
describe(GenerateCommand, () => {
  let command: GenerateCommand;
  let configurationService: ConfigurationService;
  let runService: RunService;
  let commandLogger: BuiltTestingModule<GenerateCommand>["logger"];

  let readExitCode: ReturnType<typeof captureExitCode>;

  beforeAll(async () => {
    const built = await buildTestingModule(GenerateCommand, {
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
    vi.mocked(runService.generate).mockResolvedValue({
      generatedFilePaths: ["/w/generated/widget/my-widget.ts"],
      outputDirectoryPath: "/w/generated/widget",
      templateName: "widget",
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GenerateCommand, {
      mocks: [ConfigurationService, RunService],
    });

    expect(instance).toBeInstanceOf(GenerateCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(GenerateCommand, {
      mocks: [ConfigurationService, RunService],
    });
  });

  describe("run", () => {
    it("hands the run its options, the command line and the working directory", async () => {
      await command.run(["--name=x"], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(runService.generate).toHaveBeenCalledWith({
        configurationPath: CONFIGURATION_PATH,
        directory: "/tmp/out",
        rawArguments: ["--name=x", ...process.argv.slice(2)],
        template: "widget",
        workingDirectory: process.cwd(),
      });
    });

    it("writes the files it generated to stdout, and logs them as data", async () => {
      const output = captureOutput();

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(output.stdout()).toBe("  /w/generated/widget/my-widget.ts\n");
      expect(commandLogger.info).toHaveBeenCalledWith(
        "✨ Generated instance files",
        undefined,
        { count: 1, outputDirectoryPath: "/w/generated/widget" },
      );
    });

    it("logs a debug entry marker naming the template", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(commandLogger.debug).toHaveBeenCalledWith(
        "🏗 Generating a conformetry instance",
        undefined,
        { template: "widget" },
      );
    });

    it("logs and rejects an unknown template", async () => {
      vi.mocked(runService.generate).mockRejectedValue(
        new UnknownTemplateError({
          availableTemplateNames: ["widget"],
          templateName: "nope",
        }),
      );

      await expect(
        command.run([], { config: CONFIGURATION_PATH, template: "nope" }),
      ).rejects.toThrow('Unknown template "nope"');
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected an unknown template",
        undefined,
        { template: "nope" },
      );
    });

    it("logs and rejects the removed option", async () => {
      vi.mocked(runService.generate).mockRejectedValue(
        new RemovedGeneratorOptionError(),
      );

      await expect(
        command.run(["--generator"], { config: CONFIGURATION_PATH }),
      ).rejects.toThrow("--generator was removed");
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected a removed option",
        undefined,
        { option: "--generator" },
      );
    });

    // Reported rather than thrown: nothing was generated, and the reader's
    // next move is to pass the flag the message named.
    it("reports a run with no directory as a refused command line", async () => {
      vi.mocked(runService.generate).mockRejectedValue(
        new MissingDirectoryError("widget"),
      );

      await expect(
        command.run([], { config: CONFIGURATION_PATH, template: "widget" }),
      ).resolves.toBeUndefined();
      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected a run with no directory",
        undefined,
        { template: "widget" },
      );
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the command line",
        undefined,
        { reason: expect.stringContaining("--directory") as string },
      );
    });

    it("reports a required input nobody could be asked for as a refused command line", async () => {
      vi.mocked(runService.generate).mockRejectedValue(
        new InputError("name is required. Pass --name."),
      );

      await expect(
        command.run([], {
          config: CONFIGURATION_PATH,
          directory: "/tmp/out",
          template: "widget",
        }),
      ).resolves.toBeUndefined();
      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the command line",
        undefined,
        { reason: expect.stringContaining("--name") as string },
      );
    });

    it("lets a failure that is not a refused command line propagate", async () => {
      vi.mocked(runService.generate).mockRejectedValue(
        new Error("Rendering failed."),
      );

      await expect(
        command.run([], { config: CONFIGURATION_PATH, template: "widget" }),
      ).rejects.toThrow("Rendering failed.");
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
      expect(command.parseDirectory("dir")).toBeDefined();
      expect(command.parseTemplate("widget")).toBeDefined();
    });
  });
});
