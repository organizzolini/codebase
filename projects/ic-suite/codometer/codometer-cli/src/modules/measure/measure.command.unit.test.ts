import { RunService } from "@codometer/core";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasureCommand } from "./measure.command";

import type { LoggerService } from "@codebase/observability";
import type { CapturedOutput } from "@codebase/testing";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type {
  EvaluatedLimit,
  MeasuredDirectory,
  MeasureFindings,
  MeasurementRun,
  MeasurementStart,
  RunPlan,
} from "@codometer/core";
import type { MeasureCommandOptions } from "@codometer/input";

/** Builds a limit that came out over its value. */
function buildBreach(severity: EvaluatedLimit["severity"]): EvaluatedLimit {
  return {
    breached: true,
    label: "Bundle",
    limit: 4000,
    measured: 4529,
    metric: "size",
    severity,
    target: "codebase",
  };
}

/** Builds what a measurement found, with nothing to log by default. */
function buildFindings(found: Partial<MeasureFindings> = {}): MeasureFindings {
  return {
    breachCount: 0,
    failing: [],
    failures: [],
    inputCount: 0,
    stalePaths: [],
    warnings: [],
    ...found,
  };
}

/** What measuring a directory hands back for a plan and what its measurement did. */
function buildMeasured(
  start: MeasurementStart,
  outcome: Error | MeasurementRun,
): MeasuredDirectory {
  if (start.plan === undefined) {
    return {
      failed: true,
      failure: undefined,
      report: start.rejection.reasons.join("\n"),
      run: undefined,
      start,
    };
  }

  if (outcome instanceof Error) {
    return {
      failed: true,
      failure: outcome,
      report: outcome.message,
      run: undefined,
      start,
    };
  }

  return {
    failed: outcome.failed,
    failure: undefined,
    report: outcome.report,
    run: outcome,
    start,
  };
}

/** Builds a measurement that passed, unless told otherwise. */
function buildRun(found: Partial<MeasurementRun> = {}): MeasurementRun {
  return { failed: false, findings: buildFindings(), report: "", ...found };
}

/** Builds a plan ready to measure, writing the given files. */
function buildStart(outputPaths: string[] = []): MeasurementStart {
  return {
    configurationPath: "codometer.config.ts",
    plan: createMock<RunPlan>({ outputPaths }),
    rejection: undefined,
  };
}

/** What the MeasureCommand is built with. */
const DEPENDENCIES = {
  mocks: [RunService],
} satisfies TestingModuleOptions;

describe(MeasureCommand, () => {
  let runService: RunService;
  let loggerService: LoggerService;
  let command: MeasureCommand;
  let output: CapturedOutput;
  let readExitCode: () => typeof process.exitCode;
  let start: MeasurementStart;
  let outcomes: (Error | MeasurementRun)[];

  /** Builds a command over the mocked run. */
  function buildCommand(): MeasureCommand {
    return new MeasureCommand(runService, loggerService);
  }

  /** Runs the command over the mocked run. */
  async function run(options: MeasureCommandOptions = {}): Promise<void> {
    await buildCommand().run([], { config: "codometer.config.ts", ...options });
  }

  /** Records every message the logger is given, in the order it was given. */
  function recordLogs(): string[] {
    const messages: string[] = [];

    for (const level of ["debug", "error", "info", "warn"] as const) {
      vi.mocked(loggerService[level]).mockImplementation((message) => {
        messages.push(`${level}: ${message}`);
      });
    }

    return messages;
  }

  beforeAll(async () => {
    ({ instance: command } = await buildTestingModule(
      MeasureCommand,
      DEPENDENCIES,
    ));
  });

  beforeEach(() => {
    readExitCode = captureExitCode();
    process.exitCode = 0;
    runService = createMock<RunService>();
    loggerService = createMock<LoggerService>();
    output = captureOutput();
    start = buildStart();
    outcomes = [];
    vi.mocked(runService.measureDirectory).mockImplementation(
      async () =>
        await Promise.resolve(
          buildMeasured(start, outcomes.shift() ?? buildRun()),
        ),
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeasureCommand, DEPENDENCIES);

    expect(instance).toBeInstanceOf(MeasureCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(MeasureCommand, DEPENDENCIES);
  });

  describe("named directories", () => {
    it("measures each one from its own directory with the configuration read there", async () => {
      await buildCommand().run(["/a", "/b"], {
        config: "codometer.config.ts",
      });

      expect(runService.measureDirectory).toHaveBeenNthCalledWith(
        1,
        { config: "/a/codometer.config.ts" },
        "/a",
      );
      expect(runService.measureDirectory).toHaveBeenNthCalledWith(
        2,
        { config: "/b/codometer.config.ts" },
        "/b",
      );
      expect(readExitCode()).toBe(0);
    });

    it("leaves a run that names no --config to refuse itself", async () => {
      await buildCommand().run(["/a"], {});

      expect(runService.measureDirectory).toHaveBeenCalledExactlyOnceWith(
        {},
        "/a",
      );
    });

    it("fails the run when one directory fails but still measures the rest", async () => {
      outcomes = [buildRun({ failed: true, report: "Breached" }), buildRun()];

      await buildCommand().run(["/a", "/b"], {
        check: "limits",
        config: "codometer.config.ts",
      });

      expect(runService.measureDirectory).toHaveBeenCalledTimes(2);
      expect(readExitCode()).toBe(1);
    });

    it("prints a verdict and the failing lines for each directory", async () => {
      outcomes = [
        buildRun({ failed: true, report: "Breached size: measured 2" }),
        buildRun(),
      ];

      await buildCommand().run(["/a", "/b"], {
        check: "limits",
        config: "codometer.config.ts",
      });

      expect(
        JSON.parse(output.stdout().trim().split("\n").at(-1) ?? ""),
      ).toStrictEqual([
        { directory: "/a", ok: false, report: "Breached size: measured 2" },
        { directory: "/b", ok: true, report: "" },
      ]);
    });

    it("prints no verdict for a single directory, keeping standard output for its report", async () => {
      await buildCommand().run(["/a"], { config: "codometer.config.ts" });

      expect(output.stdout()).not.toContain('"ok"');
    });

    it("fails the run when a measurement throws and still measures the rest", async () => {
      outcomes = [new Error("empty target")];

      await buildCommand().run(["/a", "/b"], {
        config: "codometer.config.ts",
      });

      expect(runService.measureDirectory).toHaveBeenCalledTimes(2);
      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "📊 Failed to measure /a",
        undefined,
        { reason: "empty target" },
      );
    });

    it("fails a directory whose planning throws, and still measures the rest", async () => {
      vi.mocked(runService.measureDirectory).mockRejectedValueOnce(
        new Error("loader crashed"),
      );

      await buildCommand().run(["/a", "/b"], {
        config: "codometer.config.ts",
      });

      expect(runService.measureDirectory).toHaveBeenCalledTimes(2);
      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "📊 Failed to measure /a",
        undefined,
        { reason: "loader crashed" },
      );
    });

    it("lets a throw out of a single run, after logging what planning settled", async () => {
      outcomes = [new Error("empty target")];

      await expect(run()).rejects.toThrow("empty target");
    });
  });

  describe("the working directory", () => {
    it("measures the process's working directory when none is named", async () => {
      await run();

      expect(runService.measureDirectory).toHaveBeenCalledExactlyOnceWith(
        { config: "codometer.config.ts" },
        process.cwd(),
      );
      expect(loggerService.debug).toHaveBeenCalledWith(
        "🚀 Started the measurement run",
        undefined,
        { directory: process.cwd() },
      );
    });
  });

  describe("a refusal", () => {
    it("logs a refused command line, measures nothing, and fails", async () => {
      start = {
        configurationPath: undefined,
        plan: undefined,
        rejection: { kind: "command-line", reasons: ["bad --check"] },
      };

      await run();

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "📊 Rejected the command line",
        undefined,
        { reasons: ["bad --check"] },
      );
    });

    it("logs a refused configuration with its reason, and fails", async () => {
      start = {
        configurationPath: undefined,
        plan: undefined,
        rejection: { kind: "configuration", reasons: ["malformed"] },
      };

      await run();

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "📊 Rejected the configuration",
        undefined,
        { reason: "malformed" },
      );
    });

    it("logs the configuration it read before refusing the command line", async () => {
      const messages = recordLogs();

      start = {
        configurationPath: "codometer.config.ts",
        plan: undefined,
        rejection: { kind: "command-line", reasons: ["--output-json"] },
      };

      await run();

      expect(messages).toStrictEqual([
        "debug: 🚀 Started the measurement run",
        "debug: 🗂️ Loaded the configuration",
        "error: 📊 Rejected the command line",
      ]);
    });

    it("reports the reasons of a refusal as the directory's verdict", async () => {
      start = {
        configurationPath: undefined,
        plan: undefined,
        rejection: { kind: "command-line", reasons: ["one", "two"] },
      };

      await buildCommand().run(["/a", "/b"], {});

      expect(
        JSON.parse(output.stdout().trim().split("\n").at(-1) ?? ""),
      ).toStrictEqual([
        { directory: "/a", ok: false, report: "one\ntwo" },
        { directory: "/b", ok: false, report: "one\ntwo" },
      ]);
    });
  });

  describe("what it excludes from measurement", () => {
    it("says on the console which files it left out", async () => {
      start = buildStart(["codometer-report.json"]);

      await run();

      expect(loggerService.info).toHaveBeenCalledWith(
        "📊 Excluded the files codometer writes from what it measures",
        undefined,
        { paths: ["codometer-report.json"] },
      );
    });

    it("says nothing about excluded files when it writes nothing at all", async () => {
      await run();

      expect(loggerService.info).not.toHaveBeenCalledWith(
        "📊 Excluded the files codometer writes from what it measures",
        undefined,
        expect.anything(),
      );
    });
  });

  describe("what it reports", () => {
    it("reports a warn breach without touching the exit code", async () => {
      outcomes = [
        buildRun({
          findings: buildFindings({
            breachCount: 1,
            warnings: [buildBreach("warn")],
          }),
        }),
      ];

      await run();

      expect(readExitCode()).toBe(0);
      expect(loggerService.warn).toHaveBeenCalledWith(
        "📊 Breached a warning limit",
        undefined,
        { limits: [buildBreach("warn")] },
      );
    });

    it("reports a failing breach and fails the run when the run says so", async () => {
      outcomes = [
        buildRun({
          failed: true,
          findings: buildFindings({
            breachCount: 1,
            failing: [buildBreach("fail")],
          }),
        }),
      ];

      await run();

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "📊 Breached a failing limit",
        undefined,
        { limits: [buildBreach("fail")] },
      );
    });

    it("reports what it could not measure", async () => {
      const failures = [
        { kind: "input" as const, reason: "gone", subject: "compiled" },
      ];

      outcomes = [buildRun({ findings: buildFindings({ failures }) })];

      await run();

      expect(loggerService.error).toHaveBeenCalledWith(
        "📊 Failed to measure part of the run",
        undefined,
        { failures },
      );
    });

    it("reports the stale reports it found", async () => {
      outcomes = [
        buildRun({
          failed: true,
          findings: buildFindings({ stalePaths: ["codometer-report.json"] }),
        }),
      ];

      await run();

      expect(loggerService.error).toHaveBeenCalledWith(
        "📊 Found stale reports",
        undefined,
        { paths: ["codometer-report.json"] },
      );
    });

    it("logs completion with the input count and breach count", async () => {
      outcomes = [
        buildRun({
          findings: buildFindings({ breachCount: 1, inputCount: 2 }),
        }),
      ];

      await run();

      expect(loggerService.info).toHaveBeenCalledWith(
        "✅ Finished the measurement run",
        undefined,
        { breachCount: 1, inputCount: 2 },
      );
    });
  });

  describe("the order of its logs", () => {
    it("logs a full run in the order the run weighs it", async () => {
      const messages = recordLogs();

      start = buildStart(["codometer-report.json"]);
      outcomes = [
        buildRun({
          failed: true,
          findings: buildFindings({
            breachCount: 2,
            failing: [buildBreach("fail")],
            failures: [{ kind: "input", reason: "gone", subject: "compiled" }],
            stalePaths: ["codometer-report.json"],
            warnings: [buildBreach("warn")],
          }),
        }),
      ];

      await run();

      expect(messages).toStrictEqual([
        "debug: 🚀 Started the measurement run",
        "debug: 🗂️ Loaded the configuration",
        "info: 📊 Excluded the files codometer writes from what it measures",
        "error: 📊 Failed to measure part of the run",
        "error: 📊 Found stale reports",
        "warn: 📊 Breached a warning limit",
        "error: 📊 Breached a failing limit",
        "info: ✅ Finished the measurement run",
      ]);
    });

    it("logs the files it left out before it measures, so a throw keeps that line", async () => {
      const messages = recordLogs();

      start = buildStart(["codometer-report.json"]);
      outcomes = [new Error("empty target")];

      await expect(run()).rejects.toThrow("empty target");
      expect(messages).toStrictEqual([
        "debug: 🚀 Started the measurement run",
        "debug: 🗂️ Loaded the configuration",
        "info: 📊 Excluded the files codometer writes from what it measures",
      ]);
    });
  });

  describe("parsers", () => {
    it("returns the parsed value for every path flag", () => {
      expect(command.parseCheck("limits")).toBe("limits");
      expect(command.parseConfig("codometer.config.ts")).toBe(
        "codometer.config.ts",
      );
      expect(command.parseFormat("json")).toBe("json");
      expect(command.parseOutputJson("report.json")).toBe("report.json");
      expect(command.parseOutputJson(true)).toBe(true);
      expect(command.parseOutputMarkdown("README.md")).toBe("README.md");
      expect(command.parseOutputMarkdown(true)).toBe(true);
    });

    it("accumulates every --inputs value into one array", () => {
      const first = command.parseInputs("src/**/*.ts", undefined);
      const second = command.parseInputs("!src/**/*.test.ts", first);

      expect(second).toStrictEqual(["src/**/*.ts", "!src/**/*.test.ts"]);
    });
  });
});
