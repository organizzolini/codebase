// 🛠️ Utilities

import { spawn } from "node:child_process";
import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import { ESLINT_BINARY } from "./eslint.constants";
import {
  buildEslintArguments,
  chooseWorkerCount,
  orderTasksHeaviestFirst,
  parseWorkerResponse,
} from "./eslint.utilities";
import { WORKER_SCRIPT_PATH } from "./eslint.worker";

import type {
  BatchedEslintTask,
  BuildEslintArguments,
  EslintTaskResult,
  EslintWorkerRequest,
} from "./eslint.types";
import type { ExecutionResult } from "@codebase/processes";
import type { SpawnOptionsWithStdioTuple, StdioPipe } from "node:child_process";

/**
 * Runs one standalone ESLint CLI invocation inside `{projectRoot}`.
 * Used for single-project runs and `--fix` tasks.
 */
export async function runEslintAlone(
  args: BuildEslintArguments & { projectRoot: string; workspaceRoot: string },
): Promise<ExecutionResult> {
  const execution = new ExecutionService();
  const result = await execution.executeAsync(
    [
      path.join(args.workspaceRoot, ESLINT_BINARY),
      ...buildEslintArguments(args),
    ],
    { cwd: path.join(args.workspaceRoot, args.projectRoot) },
  );

  return { ...result, stderr: execution.stderrOf(result) };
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

  await Promise.all(
    Array.from({ length: count }, async () =>
      driveWorker({
        nextTask: () => {
          const task = ordered[cursor];

          cursor += 1;

          return task;
        },
        onResult: (id, result) => {
          results[id] = result;
        },
        workspaceRoot: args.workspaceRoot,
      }),
    ),
  );

  return results;
}

// 🔏 Private Functions

/** Drives one persistent worker process until the shared task queue is empty. */
async function driveWorker(args: {
  readonly nextTask: () => BatchedEslintTask | undefined;
  readonly onResult: (id: string, result: EslintTaskResult) => void;
  readonly workspaceRoot: string;
}): Promise<void> {
  const first = args.nextTask();

  if (first === undefined) {
    return;
  }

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
        "--expose-gc",
        "--import",
        "@swc-node/register/esm-register",
        WORKER_SCRIPT_PATH,
      ],
      spawnOptions,
    );
    let active: BatchedEslintTask | undefined = first;
    let buffer = "";
    let stderr = "";

    const sendNext = (): void => {
      active = args.nextTask();

      if (active === undefined) {
        child.stdin.end();
      } else {
        const request: EslintWorkerRequest = {
          cache: active.cache,
          cacheLocation: active.cacheLocation,
          configuration: active.configuration,
          id: active.id,
          projectRoot: active.root,
          workspaceRoot: args.workspaceRoot,
        };

        child.stdin.write(`${JSON.stringify(request)}\n`);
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

    const initial: EslintWorkerRequest = {
      cache: first.cache,
      cacheLocation: first.cacheLocation,
      configuration: first.configuration,
      id: first.id,
      projectRoot: first.root,
      workspaceRoot: args.workspaceRoot,
    };

    child.stdin.write(`${JSON.stringify(initial)}\n`);
  });
}
