import { RunService } from "@codometer/core";
import { createMock } from "@golevelup/ts-vitest";
import { NestFactory } from "@nestjs/core";
import { vi } from "vitest";

import { countApplicationContexts } from "@codebase/testing/nestjs";

import { WeighedFilesService } from "../src/modules/weighed-files/weighed-files.service";

import type { ApplicationContexts } from "@codebase/testing/nestjs";
import type {
  MeasuredDirectory,
  MeasurementRun,
  RunPlan,
} from "@codometer/core";
import type { MockInstance } from "vitest";

/** The run's measurement call, spied on, and its contexts' counts. */
export interface RunSpies extends ApplicationContexts {
  /** Every call the run's `measureDirectory` received. */
  readonly measure: MockInstance<RunService["measureDirectory"]>;
}

/** Measures a directory by name: `bad` fails, `refused` is rejected, `crash` faults, others pass. */
export function measureDirectoryFor(directory: string): MeasuredDirectory {
  if (directory.includes("crash")) {
    throw new Error("something broke");
  }

  if (directory.includes("refused")) {
    return {
      failed: true,
      failure: undefined,
      report: "no such configuration",
      run: undefined,
      start: {
        configurationPath: undefined,
        plan: undefined,
        rejection: {
          kind: "configuration",
          reasons: ["no such configuration"],
        },
      },
    };
  }

  const bad = directory.includes("bad");
  const run: MeasurementRun = {
    failed: bad,
    findings: {
      breachCount: 0,
      failing: [],
      failures: [],
      inputCount: 0,
      stalePaths: [],
      warnings: [],
    },
    report: bad ? "limit breached" : "",
  };

  return {
    failed: run.failed,
    failure: undefined,
    report: run.report,
    run,
    start: {
      configurationPath: "codometer.config.ts",
      plan: createMock<RunPlan>(),
      rejection: undefined,
    },
  };
}

/**
 * Stands in for the run's measurement call and counts the contexts the
 * code under test opens and closes around them.
 */
export function spyOnRun(): RunSpies {
  const contexts = countApplicationContexts(NestFactory);

  // No workspace is there to have built anything.
  vi.spyOn(WeighedFilesService.prototype, "checkBuilt").mockResolvedValue();

  const measure = vi
    .spyOn(RunService.prototype, "measureDirectory")
    .mockImplementation(
      async (_options, workingDirectory) =>
        await Promise.resolve(measureDirectoryFor(workingDirectory)),
    );

  return { ...contexts, measure };
}
