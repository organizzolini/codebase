import { RunService } from "@codometer/core";
import { ConfigurationModule as CodometerConfigurationModule } from "@codometer/input";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ConfigurationCommand } from "./configuration.command";

import type { CapturedOutput } from "@codebase/testing";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { ConfigurationRun } from "@codometer/core";

/** A configuration path every listing run must now name. */
const CONFIG = "codometer.config.ts";

/** What the ConfigurationCommand is built with. */
const DEPENDENCIES = {
  imports: [CodometerConfigurationModule],
  mocks: [RunService],
} satisfies TestingModuleOptions;

/** Builds a listing that found nothing wrong, unless told otherwise. */
function buildListing(found: Partial<ConfigurationRun> = {}): ConfigurationRun {
  return {
    configurationCount: 0,
    document: "rendered",
    rootError: undefined,
    unreadableCount: 0,
    ...found,
  };
}

describe(ConfigurationCommand, () => {
  let command: ConfigurationCommand;
  let runService: RunService;
  let logger: LoggerService;
  let output: CapturedOutput;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      ConfigurationCommand,
      DEPENDENCIES,
    );

    command = instance;
    runService = module.get(RunService);
    logger = module.get(LoggerService);
  });

  beforeEach(() => {
    vi.mocked(runService.listConfigurations).mockResolvedValue(buildListing());
    output = captureOutput();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ConfigurationCommand,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(ConfigurationCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ConfigurationCommand, DEPENDENCIES);
  });

  it("writes the rendered listing to standard output", async () => {
    await command.run([], { config: CONFIG });

    expect(output.stdout()).toBe("rendered\n");
  });

  it("hands its options and the working directory to the run", async () => {
    const options = { config: CONFIG, limits: true };

    await command.run([], options);

    expect(runService.listConfigurations).toHaveBeenCalledExactlyOnceWith(
      options,
      process.cwd(),
    );
  });

  it("lets a refusal from the run reach the command line", async () => {
    vi.mocked(runService.listConfigurations).mockRejectedValue(
      new Error("--config is required"),
    );

    await expect(command.run([], {})).rejects.toThrow("--config is required");
    expect(output.stdout()).toBe("");
  });

  it("reads the directory it is given, and falls back to the working directory", () => {
    expect(command.parseDirectory("packages/logging")).toBe("packages/logging");
    expect(command.parseDirectory("")).toBe(process.cwd());
    expect(command.parseDirectory(true)).toBe(process.cwd());
  });

  it("reads the configuration path it is given", () => {
    expect(command.parseConfig("configuration/codometer.config.ts")).toBe(
      "configuration/codometer.config.ts",
    );
  });

  it("reads the format it is given, and falls back to markdown", () => {
    expect(command.parseFormat("json")).toBe("json");
    expect(command.parseFormat("")).toBe("markdown");
    expect(command.parseFormat(undefined)).toBe("markdown");
  });

  it("reads the limits flag as set whenever it is present", () => {
    expect(command.parseLimits()).toBe(true);
  });

  it("counts the configurations it could not read when it logs", async () => {
    vi.mocked(runService.listConfigurations).mockResolvedValue(
      buildListing({ configurationCount: 1, unreadableCount: 1 }),
    );

    await command.run([], { config: CONFIG });

    expect(logger.info).toHaveBeenCalledWith(
      "🔧 Listed the codometer configuration",
      undefined,
      { configurationCount: 1, unreadableCount: 1 },
    );
  });

  it("fails the run when nothing answers for the walk root, and still writes the listing", async () => {
    const readExitCode = captureExitCode();

    vi.mocked(runService.listConfigurations).mockResolvedValue(
      buildListing({ rootError: "needs a format" }),
    );

    await command.run([], { config: CONFIG });

    // The listing is what the command exists to produce, so it is still
    // written — but a zero exit code would claim the repository's own
    // exclusions were read when they never were.
    expect(output.stdout()).toBe("rendered\n");
    expect(readExitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🔧 Found no configuration answering for the walk root",
      undefined,
      { reason: "needs a format" },
    );
  });

  it("logs what it listed before it reports the walk root", async () => {
    const order: string[] = [];

    vi.mocked(logger.info).mockImplementation(() => {
      order.push("info");
    });
    vi.mocked(logger.error).mockImplementation(() => {
      order.push("error");
    });
    vi.mocked(runService.listConfigurations).mockResolvedValue(
      buildListing({ rootError: "needs a format" }),
    );

    await command.run([], { config: CONFIG });

    expect(order).toStrictEqual(["info", "error"]);
  });
});
