import { RunService } from "@coinagerie/core";
import { NestFactory } from "@nestjs/core";
import { vi } from "vitest";

import { countApplicationContexts } from "@codebase/testing/nestjs";

import type { ApplicationContexts } from "@codebase/testing/nestjs";
import type {
  DirectoryVerdict,
  MeasureDirectoriesArguments,
} from "@coinagerie/core";
import type { MockInstance } from "vitest";

/** The run over directories, spied on, and its contexts' counts. */
export interface RunSpies extends ApplicationContexts {
  /** Every call the run's `measureDirectories` received. */
  readonly measureDirectories: MockInstance<RunService["measureDirectories"]>;
}

/** Judges names: `bad` fails, `crash` throws, `silent` gets no verdict, others pass. */
export function judge(args: MeasureDirectoriesArguments): DirectoryVerdict[] {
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
 * Stands in for the run's `measureDirectories` with `judge` and counts the contexts the
 * code under test opens and closes around it.
 */
export function spyOnRun(): RunSpies {
  const contexts = countApplicationContexts(NestFactory);

  const measureDirectories = vi
    .spyOn(RunService.prototype, "measureDirectories")
    .mockImplementation(async (args) => await Promise.resolve(judge(args)));

  return { ...contexts, measureDirectories };
}
