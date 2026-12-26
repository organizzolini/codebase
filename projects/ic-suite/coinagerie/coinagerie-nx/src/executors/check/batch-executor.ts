// 🛠️ Utilities

import { RunService } from "@coinagerie/core";

import { CheckService } from "../../modules/check/check.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  CheckBatchExecutorArguments,
  CheckBatchTaskResult,
} from "../../modules/check/check.types";

/** Judges every Nx-batched task in one in-process run. Each task still passes or fails alone. */
export default async function checkBatchExecutor(
  ...args: CheckBatchExecutorArguments
): Promise<Record<string, CheckBatchTaskResult>> {
  // The run is called from here, not through a helper: every frame between
  // this and the analysis deepens the call stack the gate measures.
  const context = await openRunContext();
  const results: Record<string, CheckBatchTaskResult> = {};

  try {
    const checkService = context.get(CheckService);
    const runService = context.get(RunService);
    const { failures, groups } = checkService.groupTasks(...args);

    Object.assign(results, failures);

    for (const { mode, projectConfigurationPath, tasks } of groups) {
      const outcome = await runService
        .batch({
          directories: tasks.map(({ directory }) => directory),
          mode,
          projectConfigurationPath,
          workspaceRoot: args[3].root,
        })
        .catch((error: unknown) =>
          error instanceof Error ? error : new Error(String(error)),
        );

      Object.assign(results, checkService.settle({ outcome, tasks }));
    }
  } finally {
    await context.close();
  }

  printFailures(results);

  return results;
}

/**
 * Prints each failed task's output under its id. Nx caches batch output without
 * printing it, so a failure would otherwise be silent.
 */
function printFailures(results: Record<string, CheckBatchTaskResult>): void {
  for (const [taskId, result] of Object.entries(results)) {
    if (!result.success) {
      process.stdout.write(`\n> ${taskId}\n${result.terminalOutput}\n`);
    }
  }
}
