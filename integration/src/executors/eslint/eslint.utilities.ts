import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import {
  DEFAULT_CACHE_LOCATION,
  DEFAULT_CONFIGURATION,
  ESLINT_BINARY,
  GIGABYTES_PER_WORKER,
  HEAVY_ROOT_PATTERNS,
  MAXIMUM_WORKERS,
  MINIMUM_WORKERS,
  WORKER_HEAP_MEGABYTES,
} from "./eslint.constants";
import { WORKER_SCRIPT_PATH } from "./worker/eslint.worker";

import type {
  BatchedEslintTask,
  EslintExecutorOptions,
  EslintProjectGraph,
  EslintTaskResult,
  EslintWorkerRequest,
  EslintWorkerResponse,
  FixEslintArguments,
} from "./eslint.types";
import type { SpawnOptionsWithStdioTuple, StdioPipe } from "node:child_process";

// 🌎 Public Functions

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

/** Describes what boundary rules see of a project: all it reaches, with tags. */
export function describeBoundaries(
  graph: EslintProjectGraph,
  project: string,
): string {
  const seen = new Set([project]);
  const reached: unknown[] = [];

  // A set visits what is added while it is walked, so this follows every edge.
  for (const name of seen) {
    const data = graph.nodes[name]?.data;

    if (data !== undefined) {
      const edges = (graph.dependencies[name] ?? [])
        .filter(({ target }) => graph.nodes[target] !== undefined)
        .map(({ target, type }) => `${target} ${type}`)
        .toSorted();

      reached.push([name, data.root, data.tags, edges]);

      for (const { target } of graph.dependencies[name] ?? []) {
        seen.add(target);
      }
    }
  }

  return JSON.stringify(reached.toSorted());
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

/** Fixes what ESLint can in one project, with ESLint's own CLI. */
export async function runEslintFix(
  args: FixEslintArguments,
): Promise<EslintTaskResult> {
  const execution = new ExecutionService();
  const result = await execution.executeAsync(
    [
      path.join(args.workspaceRoot, ESLINT_BINARY),
      "--config",
      args.configuration,
      ".",
      "--fix",
    ],
    { cwd: path.join(args.workspaceRoot, args.projectRoot) },
  );

  return {
    success: result.status === 0,
    terminalOutput: `${result.stdout}${execution.stderrOf(result)}`.trim(),
  };
}

/**
 * Runs a batch of read-only ESLint tasks across a bounded pool of persistent
 * worker processes, scheduling the heaviest projects first.
 */
export async function runEslintPool(args: {
  readonly tasks: readonly BatchedEslintTask[];
  readonly workerCount?: number | undefined;
  readonly workspaceRoot: string;
}): Promise<Record<string, EslintTaskResult>> {
  const ordered = orderTasksHeaviestFirst(args.tasks);

  if (ordered.length === 0) {
    return {};
  }

  const count = args.workerCount ?? chooseWorkerCount(ordered.length);
  const results: Record<string, EslintTaskResult> = {};
  let cursor = 0;

  const nextTask = (): BatchedEslintTask | undefined => {
    const task = ordered[cursor];

    cursor += 1;

    return task;
  };
  const onResult = (id: string, result: EslintTaskResult): void => {
    results[id] = result;
  };

  await Promise.all(
    Array.from({ length: count }, async () => {
      for (let first = nextTask(); first !== undefined; first = nextTask()) {
        const isHeavy = priorityOf(first.root) < HEAVY_ROOT_PATTERNS.length;

        // A large project gets a process to itself, since it needs most of the
        // heap and a collection may not free it all for the next project.
        await driveWorker({
          first,
          nextTask: isHeavy ? () => {} : nextTask,
          onResult,
          workspaceRoot: args.workspaceRoot,
        });
      }
    }),
  );

  return results;
}

// 🔏 Private Functions

/** Drives one worker process from `first` until `nextTask` has no more. */
async function driveWorker(args: {
  readonly first: BatchedEslintTask;
  readonly nextTask: () => BatchedEslintTask | undefined;
  readonly onResult: (id: string, result: EslintTaskResult) => void;
  readonly workspaceRoot: string;
}): Promise<void> {
  const spawnOptions: SpawnOptionsWithStdioTuple<
    StdioPipe,
    StdioPipe,
    StdioPipe
  > = {
    cwd: args.workspaceRoot,
    ["env"]: {
      ...process.env,
      SWC_NODE_PROJECT: "integration/configuration/tsconfig.json",
    },
    stdio: ["pipe", "pipe", "pipe"],
  };

  await new Promise<void>((resolve) => {
    const child = spawn(
      process.execPath,
      [
        `--max-old-space-size=${String(WORKER_HEAP_MEGABYTES)}`,
        "--expose-gc",
        "--import",
        "@swc-node/register/esm-register",
        WORKER_SCRIPT_PATH,
      ],
      spawnOptions,
    );
    let active: BatchedEslintTask | undefined = args.first;
    let buffer = "";
    let stderr = "";

    const send = ({ root, ...task }: BatchedEslintTask): void => {
      const request: EslintWorkerRequest = {
        ...task,
        projectRoot: root,
        workspaceRoot: args.workspaceRoot,
      };

      child.stdin.write(`${JSON.stringify(request)}\n`);
    };

    const sendNext = (): void => {
      active = args.nextTask();

      if (active === undefined) {
        child.stdin.end();
      } else {
        send(active);
      }
    };

    child.stdout.on("data", (chunk: Buffer) => {
      buffer += chunk.toString("utf8");

      for (
        let newline = buffer.indexOf("\n");
        newline !== -1;
        newline = buffer.indexOf("\n")
      ) {
        const line = buffer.slice(0, newline);

        buffer = buffer.slice(newline + 1);

        const parsed = parseWorkerResponse(line);

        if (parsed !== undefined) {
          args.onResult(parsed.id, {
            success: parsed.success,
            terminalOutput: parsed.terminalOutput,
          });
          sendNext();
        }
      }
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });

    child.on("close", (code) => {
      if (active !== undefined) {
        args.onResult(active.id, {
          success: false,
          terminalOutput:
            `ESLint worker exited unexpectedly (${String(code)}).\n${stderr}`.trim(),
        });
      }

      resolve();
    });

    send(args.first);
  });
}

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
