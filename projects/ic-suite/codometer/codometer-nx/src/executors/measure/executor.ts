// 🛠️ Utilities

import { MeasureService } from "../../modules/measure/measure.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  MeasureExecutorContext,
  MeasureExecutorOptions,
} from "../../modules/measure/measure.types";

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
    const measureService = runContext.get(MeasureService);
    const result = await measureService.measureTask({
      options,
      task: measureService.resolveTask({ context, options }),
      workspaceRoot: context.root,
    });

    process.stdout.write(`${result.terminalOutput}\n`);

    return { success: result.success };
  } finally {
    await runContext.close();
  }
}
