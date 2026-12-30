import fs from "node:fs";
import path from "node:path";

import { DataSource } from "typeorm";
import { beforeAll, beforeEach, onTestFinished, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  startFixtureDatabase,
} from "./fixtures/fixture-persistence";

import type { FixtureDatabase } from "./fixtures/fixture-persistence";
import type { Command, ExecutionResult } from "@codebase/processes";
import type { ExecException } from "node:child_process";
import type { MockInstance } from "vitest";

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

/**
 * Puts a fake client `tool` on a PATH of its own: it records each argument
 * list in `runs`, then runs `lines` of shell.
 */
export function fakeClientTool(
  directory: string,
  tool: string,
  lines: readonly string[],
): { readonly path: string; readonly runs: string } {
  const bin = path.join(directory, "bin");
  const runs = path.join(directory, "runs");
  fs.mkdirSync(bin);
  fs.writeFileSync(
    path.join(bin, tool),
    ["#!/bin/sh", `echo "$@" >> "${runs}"`, ...lines, ""].join("\n"),
    { mode: 0o755 },
  );
  return { path: bin, runs };
}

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

/**
 * A fixture database for the whole suite, `seed` run against it before each
 * test. Readable once the suite has started.
 */
export function useFixtureDatabase(
  seed: readonly string[] = [],
): FixtureDatabase {
  const { database, start } = pendingFixtureDatabase();
  startForSuite([start], async () => {
    for (const statement of seed) await database.query(statement);
  });
  return database;
}

/** Two fixture databases for the whole suite, to copy rows between. */
export function useFixtureDatabasePair(): {
  readonly source: FixtureDatabase;
  readonly target: FixtureDatabase;
} {
  const source = pendingFixtureDatabase();
  const target = pendingFixtureDatabase();
  startForSuite([source.start, target.start]);
  return { source: source.database, target: target.database };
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

/** A fixture database that reads as the one `start` starts. */
function pendingFixtureDatabase(): {
  readonly database: FixtureDatabase;
  readonly start: () => Promise<FixtureDatabase>;
} {
  let started: FixtureDatabase | undefined;
  const current = (): FixtureDatabase => {
    if (started === undefined) {
      throw new Error("The fixture database was read before its suite started");
    }
    return started;
  };

  return {
    database: {
      get admin() {
        return current().admin;
      },
      close: async () => current().close(),
      get connection() {
        return current().connection;
      },
      query: async (sql, values) => current().query(sql, values),
      get uri() {
        return current().uri;
      },
    },
    start: async () => {
      started = await startFixtureDatabase();
      return started;
    },
  };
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

/** Starts databases together before the suite, seeds before each test, and closes them after. */
function startForSuite(
  starts: readonly (() => Promise<FixtureDatabase>)[],
  seed: () => Promise<void> = async () => {},
): void {
  beforeAll(async () => {
    const databases = await Promise.all(starts.map(async (start) => start()));

    return async () => {
      await Promise.all(databases.map(async (database) => database.close()));
    };
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(seed, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);
}

/** The contents of the `--use-list` file named in `args`, if any. */
function useListOf(args: readonly string[]): string | undefined {
  const option = args.find((argument) => argument.startsWith("--use-list="));
  return option === undefined
    ? undefined
    : fs.readFileSync(option.slice("--use-list=".length), "utf8");
}
