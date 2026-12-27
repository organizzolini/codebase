// 🛠️ Utilities

import { RunService } from "@coinagerie/core";

import { MeasureTaskService } from "../../modules/measure-task/measure-task.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  MeasureBatchExecutorArguments,
  MeasureBatchTaskResult,
} from "../../modules/measure-task/measure-task.types";

/** Judges every Nx-batched task in one in-process run. Each task still passes or fails alone. */
export default async function measureBatchExecutor(
  ...args: MeasureBatchExecutorArguments
): Promise<Record<string, MeasureBatchTaskResult>> {
  // The run is called from here, not through a helper: every frame between
  // this and the analysis deepens the call stack the gate measures.
  const context = await openRunContext();
  const results: Record<string, MeasureBatchTaskResult> = {};

  try {
    const measureTaskService = context.get(MeasureTaskService);
    const runService = context.get(RunService);
    const { failures, groups } = measureTaskService.groupTasks(...args);

    Object.assign(results, failures);

    for (const { mode, projectConfigurationPath, tasks } of groups) {
      const outcome = await runService
        .measureDirectories({
          directories: tasks.map(({ directory }) => directory),
          mode,
          projectConfigurationPath,
          workspaceRoot: args[3].root,
        })
        .catch((error: unknown) =>
          error instanceof Error ? error : new Error(String(error)),
        );

      Object.assign(results, measureTaskService.settle({ outcome, tasks }));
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
function printFailures(results: Record<string, MeasureBatchTaskResult>): void {
  for (const [taskId, result] of Object.entries(results)) {
    if (!result.success) {
      process.stdout.write(`\n> ${taskId}\n${result.terminalOutput}\n`);
    }
  }
}
