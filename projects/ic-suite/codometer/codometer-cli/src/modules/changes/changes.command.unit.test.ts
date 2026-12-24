import path from "node:path";

import { ChangesService, RunService } from "@codometer/core";
import { ConfigurationModule as CodometerConfigurationModule } from "@codometer/input";
import { createMock } from "@golevelup/ts-vitest";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { LoggerService } from "@codebase/observability";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ChangesCommand } from "./changes.command";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { CodometerChangeReport } from "@codometer/interface";
import type { MetricCollection } from "@codometer/output";

const collection: MetricCollection = { failures: [], rows: [] };

const changeReport = createMock<CodometerChangeReport>({
  failures: [],
  items: [],
});

/** What the ChangesCommand is built with. */
const DEPENDENCIES = {
  imports: [CodometerConfigurationModule],
  mocks: [ChangesService, RunService],
} satisfies TestingModuleOptions;

describe(ChangesCommand, () => {
  let command: ChangesCommand;
  let changesService: ChangesService;
  let logger: LoggerService;
  let runService: RunService;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      ChangesCommand,
      DEPENDENCIES,
    );

    command = instance;
    logger = await module.resolve(LoggerService);
    runService = module.get(RunService);
    changesService = module.get(ChangesService);
  });

  beforeEach(() => {
    vi.mocked(runService.collectChanges).mockReturnValue(collection);
    vi.mocked(runService.emitChanges).mockResolvedValue();
    vi.mocked(runService.emitChangeReport).mockResolvedValue();
    vi.mocked(changesService.report).mockResolvedValue({
      report: changeReport,
      types: [],
    });
  });

  afterEach(() => {
    process.exitCode = 0;
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ChangesCommand, DEPENDENCIES);

    expect(instance).toBeInstanceOf(ChangesCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ChangesCommand, DEPENDENCIES);
  });

  it.each([
    { flag: "--baseline", parse: "parseBaseline" },
    { flag: "--baseline-url", parse: "parseBaselineUrl" },
    { flag: "--markdown", parse: "parseMarkdown" },
    { flag: "--output", parse: "parseOutput" },
  ] as const)("reads $flag, treating an empty value as absent", ({ parse }) => {
    expect(command[parse]("value")).toBe("value");
    expect(command[parse]("")).toBeUndefined();
    expect(command[parse](undefined)).toBeUndefined();
    // An empty shell variable reaches commander as a valueless flag, which it
    // reports as `true`; rendering that would link to the word "true".
    expect(command[parse](true)).toBeUndefined();
  });

  it("defaults the directory to the process working directory", () => {
    expect(command.parseDirectory("/some/directory")).toBe("/some/directory");
    expect(command.parseDirectory(undefined)).toBe(process.cwd());
  });

  it("hands its options and the working directory to the run", async () => {
    const options = { baseline: ".baseline", output: "section.md" };

    await command.run([], options);

    expect(runService.collectChanges).toHaveBeenCalledExactlyOnceWith(
      options,
      process.cwd(),
    );
    expect(runService.emitChanges).toHaveBeenCalledExactlyOnceWith(
      options,
      collection,
    );
  });

  it("logs how many rows and failures it collected, before it emits them", async () => {
    vi.mocked(runService.collectChanges).mockReturnValue({
      failures: [],
      rows: [createMock<MetricCollection["rows"][number]>()],
    });

    await command.run([], {});

    expect(logger.info).toHaveBeenCalledWith(
      "⏲️ Collected the codometer change report",
      undefined,
      { failures: 0, rows: 1 },
    );
    expect(logger.info).toHaveBeenCalledBefore(
      vi.mocked(runService.emitChanges),
    );
  });

  it.each([
    { flag: "--base", parse: "parseBase" },
    { flag: "--config", parse: "parseConfig" },
    { flag: "--head", parse: "parseHead" },
    { flag: "--maximum-characters", parse: "parseMaximumCharacters" },
  ] as const)("keeps $flag as written, empty included", ({ parse }) => {
    expect(command[parse]("value")).toBe("value");
    expect(command[parse]("")).toBe("");
  });

  it("reads --pull-request-url, treating an empty value as absent", () => {
    expect(command.parsePullRequestUrl("value")).toBe("value");
    expect(command.parsePullRequestUrl("")).toBeUndefined();
  });

  it("compares with --base, and emits the report", async () => {
    const options = { base: "main", config: "codometer.config.ts" };

    await command.run([], options);

    expect(changesService.report).toHaveBeenCalledExactlyOnceWith({
      base: "main",
      baselineDirectory: undefined,
      configurationPath: path.resolve("codometer.config.ts"),
      head: undefined,
      workingDirectory: process.cwd(),
    });
    expect(runService.emitChangeReport).toHaveBeenCalledExactlyOnceWith(
      options,
      changeReport,
      [],
    );
    expect(runService.collectChanges).not.toHaveBeenCalled();
    expect(logger.info).toHaveBeenCalledWith(
      "⏲️ Compared the branch with its base",
      undefined,
      {
        failures: 0,
        items: 0,
      },
    );
  });

  it("passes --head, --baseline and --directory on to the comparison", async () => {
    await command.run([], {
      base: "main",
      baseline: ".baseline",
      config: "codometer.config.ts",
      directory: "/elsewhere",
      head: "HEAD",
      maximumCharacters: "10",
    });

    expect(changesService.report).toHaveBeenCalledExactlyOnceWith({
      base: "main",
      baselineDirectory: ".baseline",
      configurationPath: path.resolve("codometer.config.ts"),
      head: "HEAD",
      workingDirectory: "/elsewhere",
    });
    expect(process.exitCode).toBe(0);
  });

  it.each([
    { options: { base: "" }, reason: "--base needs a ref." },
    { options: { base: "main", head: "" }, reason: "--head needs a ref." },
    {
      options: { base: "main", config: undefined },
      reason:
        "--base needs --config, naming the configuration that declares `changes`.",
    },
    ...["", "0", "-1", "1.5", "1e3", "many", "9".repeat(400)].map(
      (maximumCharacters) => ({
        options: { base: "main", maximumCharacters },
        reason: `--maximum-characters takes a positive whole number, not "${maximumCharacters}".`,
      }),
    ),
  ])("refuses $options in one sentence", async ({ options, reason }) => {
    await command.run([], { config: "codometer.config.ts", ...options });

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "📊 Failed to compare the branch",
      undefined,
      { reason },
    );
    expect(process.exitCode).toBe(1);
    expect(changesService.report).not.toHaveBeenCalled();
    expect(runService.emitChangeReport).not.toHaveBeenCalled();
  });

  it.each([new Error("No."), "No."])(
    "says why the comparison failed, without a stack: %s",
    async (thrown) => {
      vi.mocked(changesService.report).mockRejectedValue(thrown);

      await command.run([], { base: "main", config: "codometer.config.ts" });

      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        "📊 Failed to compare the branch",
        undefined,
        { reason: "No." },
      );
      expect(process.exitCode).toBe(1);
    },
  );
});
