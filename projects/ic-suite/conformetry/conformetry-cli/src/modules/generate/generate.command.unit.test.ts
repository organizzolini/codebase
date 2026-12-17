import { mkdir } from "node:fs/promises";
import path from "node:path";

import { ParentModule, ParentService, RunService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  captureExitCode,
  captureOutput,
  useTemporaryDirectory,
} from "@codebase/testing";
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

  const readScopeRoot = useTemporaryDirectory("generate-command-parent");

  beforeAll(async () => {
    const built = await buildTestingModule(GenerateCommand, {
      imports: [ParentModule],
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
      kind: "generated",
      outputDirectoryPath: "/w/generated/widget",
      templateName: "widget",
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GenerateCommand, {
      imports: [ParentModule],
      mocks: [ConfigurationService, RunService],
    });

    expect(instance).toBeInstanceOf(GenerateCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(GenerateCommand, {
      imports: [ParentModule],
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

    it("writes into the folder beneath the parent, searched for under the directory", async () => {
      const scope = path.join(readScopeRoot(), "hooks");

      await mkdir(path.join(scope, "use-query-strip"), { recursive: true });
      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: scope,
        parent: "use-query-strip",
        template: "widget",
      });

      expect(runService.generate).toHaveBeenCalledWith(
        expect.objectContaining({
          directory: path.join(scope, "use-query-strip/hooks"),
        }),
      );
    });

    it("refuses an unknown parent as a command-line rejection, before running", async () => {
      const scope = path.join(readScopeRoot(), "hooks");

      await mkdir(scope, { recursive: true });
      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: scope,
        parent: "missing",
        template: "widget",
      });

      expect(runService.generate).not.toHaveBeenCalled();
      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the command line",
        undefined,
        { reason: expect.stringContaining("No unit named missing") as string },
      );
    });

    it("refuses a directory that does not exist, naming it", async () => {
      const scope = path.join(readScopeRoot(), "absent");

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: scope,
        parent: "use-query-strip",
        template: "widget",
      });

      expect(runService.generate).not.toHaveBeenCalled();
      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the command line",
        undefined,
        {
          reason: expect.stringContaining(
            `No unit named use-query-strip under ${scope}`,
          ) as string,
        },
      );
    });

    it("reports a thrown value that is not an error", async () => {
      const resolveParentDirectory = vi
        .spyOn(ParentService.prototype, "resolveParentDirectory")
        .mockImplementation(() => {
          const reason: unknown = "unreadable";

          throw reason;
        });

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: readScopeRoot(),
        parent: "use-query-strip",
        template: "widget",
      });
      resolveParentDirectory.mockRestore();

      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the command line",
        undefined,
        { reason: "unreadable" },
      );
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

    // Reported rather than thrown: nothing was generated, and the reader's
    // next move is to pass the flag the message named.
    it("reports a refused command line and fails the command", async () => {
      vi.mocked(runService.generate).mockResolvedValue({
        kind: "rejected",
        rejection: {
          kind: "command-line",
          reasons: ['Unknown template "nope". Available: widget'],
        },
      });

      await expect(
        command.run([], { config: CONFIGURATION_PATH, template: "nope" }),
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
      vi.mocked(runService.generate).mockResolvedValue({
        kind: "rejected",
        rejection: { kind: "configuration", reasons: ["ENOENT"] },
      });

      await command.run([], { config: CONFIGURATION_PATH });

      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the configuration",
        undefined,
        { reason: "ENOENT" },
      );
    });

    it("lets a failure of the tool itself propagate", async () => {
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
      expect(command.parseParent("use-query-strip")).toBeDefined();
      expect(command.parseTemplate("widget")).toBeDefined();
    });
  });
});
