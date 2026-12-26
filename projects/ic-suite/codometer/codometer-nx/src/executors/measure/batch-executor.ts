// 🛠️ Utilities

import { MeasureTaskService } from "../../modules/measure-task/measure-task.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  MeasureBatchExecutorArguments,
  MeasureBatchTaskResult,
} from "../../modules/measure-task/measure-task.types";

/**
 * Measures every Nx-batched task in one in-process context. Each task still
 * passes, fails and is cached alone.
 */
export default async function measureBatchExecutor(
  ...args: MeasureBatchExecutorArguments
): Promise<Record<string, MeasureBatchTaskResult>> {
  const context = await openRunContext();
  const results: Record<string, MeasureBatchTaskResult> = {};

  try {
    const measureTaskService = context.get(MeasureTaskService);
    const { failures, groups } = measureTaskService.groupTasks(...args);

    Object.assign(results, failures);

    for (const { options, tasks } of groups) {
      for (const task of tasks) {
        results[task.id] = await measureTaskService.measureTask({
          options,
          task,
          workspaceRoot: args[3].root,
        });
      }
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
