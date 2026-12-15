import { RunService } from "@codometer/core";
import { createMock } from "@golevelup/ts-vitest";
import { NestFactory } from "@nestjs/core";
import { vi } from "vitest";

import type {
  MeasurementRun,
  MeasurementStart,
  RunPlan,
} from "@codometer/core";
import type { INestApplicationContext } from "@nestjs/common";
import type { MockInstance } from "vitest";

/** The real boot, kept before any spy replaces it. */
const create = NestFactory.createApplicationContext.bind(NestFactory);

/** The run's two measurement calls, spied on, and its contexts' counts. */
export interface RunSpies {
  /** How many contexts were closed. */
  readonly closed: () => number;
  /** How many contexts were booted. */
  readonly opened: () => number;
  /** Every call the run's `planMeasurement` received. */
  readonly plan: MockInstance<RunService["planMeasurement"]>;
  /** Every call the run's `runMeasurement` received. */
  readonly run: MockInstance<RunService["runMeasurement"]>;
}

/** Measures by name: `bad` fails with a report, others pass. */
export function measure(directory: string): MeasurementRun {
  const bad = directory.includes("bad");

  return {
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
}

/** Plans a measurement by name: `refused` is rejected, `crash` throws, others get a plan. */
export function planFor(directory: string): MeasurementStart {
  if (directory.includes("crash")) {
    throw new Error("something broke");
  }

  if (directory.includes("refused")) {
    return {
      configurationPath: undefined,
      plan: undefined,
      rejection: { kind: "configuration", reason: "no such configuration" },
    };
  }

  return {
    configurationPath: "codometer.config.ts",
    plan: createMock<RunPlan>(),
    rejection: undefined,
  };
}

/**
 * Stands in for the run's two measurement calls and counts the contexts the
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

  const plan = vi
    .spyOn(RunService.prototype, "planMeasurement")
    .mockImplementation(
      async (_options, workingDirectory) =>
        await Promise.resolve(planFor(workingDirectory)),
    );
  const run = vi
    .spyOn(RunService.prototype, "runMeasurement")
    .mockImplementation((_plan, workingDirectory) => measure(workingDirectory));

  return {
    closed: () => closes.mock.calls.length,
    opened: () => contexts.length,
    plan,
    run,
  };
}
