// 🛠️ Utilities

import { RunService } from "@codometer/core";

import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import { groupTasks, measureTask } from "./executor.utilities";

import type {
  MeasureBatchExecutorArguments,
  MeasureBatchTaskResult,
} from "./executor.types";

/**
 * Measures every Nx-batched task in one in-process context. Each task still
 * passes, fails and is cached alone.
 */
export default async function measureBatchExecutor(
  ...args: MeasureBatchExecutorArguments
): Promise<Record<string, MeasureBatchTaskResult>> {
  const { failures, groups } = groupTasks(...args);
  const results = { ...failures };

  if (groups.length > 0) {
    const context = await openRunContext();

    try {
      const runService = context.get(RunService);

      for (const group of groups) {
        for (const task of group.tasks) {
          results[task.id] = await measureTask({
            options: group.options,
            runService,
            task,
            workspaceRoot: args[3].root,
          });
        }
      }
    } finally {
      await context.close();
    }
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
