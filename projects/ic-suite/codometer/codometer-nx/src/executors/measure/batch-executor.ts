// 🛠️ Utilities

import { MeasureService } from "../../modules/measure/measure.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  MeasureBatchExecutorArguments,
  MeasureBatchTaskResult,
} from "../../modules/measure/measure.types";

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
    const measureService = context.get(MeasureService);
    const { failures, groups } = measureService.groupTasks(...args);

    Object.assign(results, failures);

    for (const { options, tasks } of groups) {
      for (const task of tasks) {
        results[task.id] = await measureService.measureTask({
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
