import { RunService } from "@coinagerie/core";
import { NestFactory } from "@nestjs/core";
import { vi } from "vitest";

import type { BatchArguments, BatchVerdict } from "@coinagerie/core";
import type { INestApplicationContext } from "@nestjs/common";
import type { MockInstance } from "vitest";

/** The real boot, kept before any spy replaces it. */
const create = NestFactory.createApplicationContext.bind(NestFactory);

/** The run's batch, spied on, and its contexts' counts. */
export interface RunSpies {
  /** Every call the run's `batch` received. */
  readonly batch: MockInstance<RunService["batch"]>;
  /** How many contexts were closed. */
  readonly closed: () => number;
  /** How many contexts were booted. */
  readonly opened: () => number;
}

/** Judges names: `bad` fails, `crash` throws, `silent` gets no verdict, others pass. */
export function judge(args: BatchArguments): BatchVerdict[] {
  return args.directories
    .filter((directory) => !directory.includes("silent"))
    .map((directory) => {
      if (directory.includes("crash")) {
        throw new Error("something broke");
      }

      const bad = directory.includes("bad");

      return {
        directory,
        ok: !bad,
        report: bad ? "missing: argv" : args.mode === "write" ? "wrote" : "",
      };
    });
}

/**
 * Stands in for the run's `batch` with `judge` and counts the contexts the
 * code under test opens and closes around it.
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

  const batch = vi
    .spyOn(RunService.prototype, "batch")
    .mockImplementation(async (args) => await Promise.resolve(judge(args)));

  return {
    batch,
    closed: () => closes.mock.calls.length,
    opened: () => contexts.length,
  };
}
