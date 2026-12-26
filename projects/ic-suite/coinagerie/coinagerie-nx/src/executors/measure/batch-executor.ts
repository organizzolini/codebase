// 🛠️ Utilities

import { RunService } from "@coinagerie/core";

import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import { groupTasks, settle } from "./executor.utilities";

import type {
  MeasureBatchExecutorArguments,
  MeasureBatchTaskResult,
} from "./executor.types";

/** Judges every Nx-batched task in one in-process run. Each task still passes or fails alone. */
export default async function measureBatchExecutor(
  ...args: MeasureBatchExecutorArguments
): Promise<Record<string, MeasureBatchTaskResult>> {
  // The run is called from here, not through a helper: every frame between
  // this and the analysis deepens the call stack the gate measures.
  const { failures, groups } = groupTasks(...args);
  const results = { ...failures };

  if (groups.length > 0) {
    const context = await openRunContext();

    try {
      const runService = context.get(RunService);

      for (const group of groups) {
        const outcome = await runService
          .batch({
            directories: group.tasks.map(({ directory }) => directory),
            mode: group.mode,
            projectConfigurationPath: group.projectConfigurationPath,
            workspaceRoot: args[3].root,
          })
          .catch((error: unknown) =>
            error instanceof Error ? error : new Error(String(error)),
          );

        Object.assign(results, settle({ outcome, tasks: group.tasks }));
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
