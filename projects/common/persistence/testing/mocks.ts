import fs from "node:fs";
import path from "node:path";

import { DataSource } from "typeorm";
import { afterEach, beforeEach, onTestFinished, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";

import type { Command, ExecutionResult } from "@codebase/processes";
import type { ExecException } from "node:child_process";
import type { MockInstance } from "vitest";

/**
 * Default test date used across time-sensitive tests.
 */
export const DEFAULT_TEST_DATE = new Date("2025-03-20T14:46:00Z");

/** Next mocked process's behavior, and every start so far. */
const processes: { outcome: ProcessOutcome; spawned: SpawnedProcess[] } = {
  outcome: {},
  spawned: [],
};

/**
 * One process the mocked execution service was asked to start.
 */
export interface SpawnedProcess {
  readonly args: readonly string[];
  readonly environment: NodeJS.ProcessEnv | undefined;
  readonly file: string;

  /** What each `--file=<path>` it was handed held, by file name. */
  readonly files: Readonly<Record<string, string>>;

  /**
   * What the `--use-list=<path>` file it was handed held when it started;
   * the caller may remove the file once the process exits.
   */
  readonly useList: string | undefined;
}

/**
 * How every process the mocked execution service starts will exit.
 */
interface ProcessOutcome {
  readonly error?: ExecException;

  /**
   * How a `pg_restore --list` of a dump's contents exits; by default as
   * the rest of the outcome.
   */
  readonly list?: StepOutcome;

  readonly stderr?: string;
  readonly stdout?: string;

  /**
   * How a `--version` check exits, which never follows the rest of the
   * outcome; by default the tool reports version 18.
   */
  readonly version?: StepOutcome;
}

/** How one kind of process, such as a `--version` check, exits. */
type StepOutcome = Pick<ProcessOutcome, "error" | "stderr" | "stdout">;

/** Stands in for the database every data source connects to; its queries. */
export function mockDataSource(): MockInstance<DataSource["query"]> {
  vi.spyOn(DataSource.prototype, "initialize").mockResolvedValue(
    new DataSource({ type: "postgres" }),
  );
  onTestFinished(() => {
    vi.restoreAllMocks();
  });
  return vi.spyOn(DataSource.prototype, "query").mockResolvedValue([]);
}

/**
 * Fakes timers at a fixed system time before each test and restores real
 * timers after.
 */
export function mockDates(date: Date = DEFAULT_TEST_DATE): void {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(date);
  });

  afterEach(() => {
    vi.useRealTimers();
  });
}

/**
 * Makes each process `executeAsync` starts exit as `outcome` says, starting
 * nothing. A successful `pg_dump` writes its file. Returns the recorded starts.
 */
export function mockProcesses(outcome: ProcessOutcome = {}): SpawnedProcess[] {
  const spawned: SpawnedProcess[] = [];
  processes.outcome = outcome;
  processes.spawned = spawned;
  const spy = vi
    .spyOn(ExecutionService.prototype, "executeAsync")
    .mockImplementation(async ([file, ...args]: Command, options = {}) => {
      await Promise.resolve();
      const exit = outcomeFor(file, args, processes.outcome);
      processes.spawned.push({
        args,
        environment: options.env,
        file,
        files: filesOf(args),
        useList: useListOf(args),
      });
      // A pg_dump that succeeds has written the file it was given.
      for (const argument of args) {
        if (
          exit.error === undefined &&
          file === "pg_dump" &&
          argument.startsWith("--file=")
        ) {
          fs.writeFileSync(argument.slice("--file=".length), "dump");
        }
      }
      return resultOf(exit);
    });
  onTestFinished(() => {
    spy.mockRestore();
  });
  return spawned;
}

/**
 * Lets a test set whether `process.stdin` reads as a terminal, restoring the
 * real value after that test.
 */
export function mockStandardInputTerminal(): (isTerminal: boolean) => void {
  const original = Object.getOwnPropertyDescriptor(process.stdin, "isTTY");

  return (isTerminal) => {
    Object.defineProperty(process.stdin, "isTTY", {
      configurable: true,
      value: isTerminal,
      writable: true,
    });

    onTestFinished(() => {
      if (original) {
        Object.defineProperty(process.stdin, "isTTY", original);
      } else {
        Reflect.deleteProperty(process.stdin, "isTTY");
      }
    });
  };
}

/** The contents of the `--file` files in `args` that exist, by file name. */
function filesOf(args: readonly string[]): Record<string, string> {
  const files = args
    .filter((argument) => argument.startsWith("--file="))
    .map((argument) => argument.slice("--file=".length))
    .filter((file) => fs.existsSync(file));
  return Object.fromEntries(
    files.map((file) => [path.basename(file), fs.readFileSync(file, "utf8")]),
  );
}

/**
 * The outcome of `file` run with `args`: a `--version` check as
 * `outcome.version` says, a `--list` as `outcome.list`, and anything else as
 * the outcome.
 */
function outcomeFor(
  file: string,
  args: readonly string[],
  outcome: ProcessOutcome,
): StepOutcome {
  if (args.length === 1 && args[0] === "--version") {
    return outcome.version ?? { stdout: `${file} (PostgreSQL) 18.6\n` };
  }
  if (args.includes("--list")) return outcome.list ?? outcome;
  return outcome;
}

/** What `executeAsync` reports for a process that exited as `exit` says. */
function resultOf({
  error,
  stderr = "",
  stdout = "",
}: StepOutcome): ExecutionResult {
  if (error === undefined) {
    return { status: 0, stderr, stdout, timedOut: false };
  }
  const exited = typeof error.code === "number";
  return {
    ...(exited
      ? {}
      : {
          failure: {
            ...(typeof error.code === "string" ? { code: error.code } : {}),
            message: error.message,
          },
        }),
    status: exited ? Number(error.code) : 1,
    stderr,
    stdout,
    timedOut: false,
  };
}

/** The contents of the `--use-list` file named in `args`, if any. */
function useListOf(args: readonly string[]): string | undefined {
  const option = args.find((argument) => argument.startsWith("--use-list="));
  return option === undefined
    ? undefined
    : fs.readFileSync(option.slice("--use-list=".length), "utf8");
}
