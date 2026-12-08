import os from "node:os";
import path from "node:path";

import {
  DEFAULT_CACHE_LOCATION,
  DEFAULT_CONFIGURATION,
  GIGABYTES_PER_WORKER,
  HEAVY_ROOT_PATTERNS,
  MAXIMUM_WORKERS,
  MINIMUM_WORKERS,
} from "./eslint.constants";

import type {
  BatchedEslintTask,
  BuildEslintArguments,
  EslintExecutorOptions,
  EslintWorkerResponse,
} from "./eslint.types";

// 🌎 Public Functions

/** Builds the CLI arguments for a single or fixing ESLint invocation in `{projectRoot}`. */
export function buildEslintArguments(
  args: BuildEslintArguments & { workspaceRoot: string },
): string[] {
  return [
    "--config",
    args.configuration,
    ".",
    ...(args.fix ? ["--fix"] : []),
    ...(!args.fix && args.cache
      ? [
          "--cache",
          "--cache-strategy",
          "content",
          "--cache-location",
          path.join(args.workspaceRoot, args.cacheLocation),
        ]
      : []),
  ];
}

/**
 * Chooses how many persistent ESLint workers to spawn, bounded by CPU,
 * memory, and task count.
 */
export function chooseWorkerCount(
  taskCount: number,
  cpus = os.availableParallelism(),
  totalMemoryBytes = os.totalmem(),
): number {
  if (taskCount <= 1) {
    return 1;
  }

  const byMemory = Math.floor(
    totalMemoryBytes / (GIGABYTES_PER_WORKER * 1024 ** 3),
  );
  const target = Math.min(cpus, Math.max(MINIMUM_WORKERS, byMemory));

  return Math.max(1, Math.min(taskCount, target, MAXIMUM_WORKERS));
}

/** Orders batched tasks heaviest-first so large projects never straggle at the tail. */
export function orderTasksHeaviestFirst(
  tasks: readonly BatchedEslintTask[],
): BatchedEslintTask[] {
  return tasks.toSorted((left, right) => {
    const rankDifference = priorityOf(left.root) - priorityOf(right.root);

    return rankDifference === 0
      ? left.root.localeCompare(right.root)
      : rankDifference;
  });
}

/** Parses one JSON response line from a worker, or `undefined` if malformed. */
export function parseWorkerResponse(
  line: string,
): EslintWorkerResponse | undefined {
  let parsed: unknown;

  try {
    parsed = JSON.parse(line);
  } catch {
    return undefined;
  }

  if (!isRecord(parsed)) {
    return undefined;
  }

  const { id, success, terminalOutput } = parsed;

  if (
    typeof id !== "string" ||
    typeof success !== "boolean" ||
    typeof terminalOutput !== "string"
  ) {
    return undefined;
  }

  return { id, success, terminalOutput };
}

/** Resolves optional executor options against their defaults. */
export function resolveEslintOptions(options: EslintExecutorOptions): {
  cache: boolean;
  cacheLocation: string;
  configuration: string;
  fix: boolean;
} {
  return {
    cache: options.cache ?? true,
    cacheLocation: options.cacheLocation ?? DEFAULT_CACHE_LOCATION,
    configuration: options.configuration ?? DEFAULT_CONFIGURATION,
    fix: options.fix === true,
  };
}

// 🔏 Private Functions

/** Whether an unknown JSON value is a key-value record. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Lower index means higher scheduling priority; unmatched roots run last. */
function priorityOf(root: string): number {
  const index = HEAVY_ROOT_PATTERNS.findIndex((pattern) =>
    root.includes(pattern),
  );

  return index === -1 ? HEAVY_ROOT_PATTERNS.length : index;
}
