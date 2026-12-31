import { RunService } from "@codometer/core";
import { createMock } from "@golevelup/ts-vitest";
import { NestFactory } from "@nestjs/core";
import { vi } from "vitest";

import { WeighedFilesService } from "../src/modules/weighed-files/weighed-files.service";

import type {
  MeasuredDirectory,
  MeasurementRun,
  RunPlan,
} from "@codometer/core";
import type { INestApplicationContext } from "@nestjs/common";
import type { MockInstance } from "vitest";

/** The real boot, kept before any spy replaces it. */
const create = NestFactory.createApplicationContext.bind(NestFactory);

/** The run's measurement call, spied on, and its contexts' counts. */
export interface RunSpies {
  /** How many contexts were closed. */
  readonly closed: () => number;
  /** Every call the run's `measureDirectory` received. */
  readonly measure: MockInstance<RunService["measureDirectory"]>;
  /** How many contexts were booted. */
  readonly opened: () => number;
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
  const contexts: INestApplicationContext[] = [];
  const closes = vi.fn<() => void>();

  vi.spyOn(NestFactory, "createApplicationContext").mockImplementation(
    async (...parameters: Parameters<typeof create>) => {
      const context = await create(...parameters);
      const close = context.close.bind(context);

      vi.spyOn(context, "close").mockImplementation(async () => {
        closes();
        await close();
      });
      contexts.push(context);

      return context;
    },
  );

  // No workspace is there to have built anything.
  vi.spyOn(WeighedFilesService.prototype, "checkBuilt").mockResolvedValue();

  const measure = vi
    .spyOn(RunService.prototype, "measureDirectory")
    .mockImplementation(
      async (_options, workingDirectory) =>
        await Promise.resolve(measureDirectoryFor(workingDirectory)),
    );

  return {
    closed: () => closes.mock.calls.length,
    measure,
    opened: () => contexts.length,
  };
}
