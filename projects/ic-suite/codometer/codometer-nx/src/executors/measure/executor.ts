// 🛠️ Utilities

import { MeasureTaskService } from "../../modules/measure-task/measure-task.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  MeasureExecutorContext,
  MeasureExecutorOptions,
} from "../../modules/measure-task/measure-task.types";

/**
 * Measures one project in this process and fails the task when the run fails.
 * Runs when batching is off.
 */
export default async function measureExecutor(
  options: MeasureExecutorOptions,
  context: MeasureExecutorContext,
): Promise<{ success: boolean }> {
  const runContext = await openRunContext();

  try {
    const measureTaskService = runContext.get(MeasureTaskService);
    const result = await measureTaskService.measureTask({
      options,
      task: measureTaskService.resolveTask({ context, options }),
      workspaceRoot: context.root,
    });

    process.stdout.write(`${result.terminalOutput}\n`);

    return { success: result.success };
  } finally {
    await runContext.close();
  }
}
