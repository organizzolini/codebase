// 🛠️ Utilities

import { RunService } from "@codometer/core";

import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import { measureTask, resolveTask } from "./executor.utilities";

import type {
  MeasureExecutorContext,
  MeasureExecutorOptions,
} from "./executor.types";

/**
 * Measures one project in this process and fails the task when the run fails.
 * Runs when batching is off.
 */
export default async function measureExecutor(
  options: MeasureExecutorOptions,
  context: MeasureExecutorContext,
): Promise<{ success: boolean }> {
  const task = resolveTask({ context, options });
  const runContext = await openRunContext();

  try {
    const result = await measureTask({
      options,
      runService: runContext.get(RunService),
      task,
      workspaceRoot: context.root,
    });

    process.stdout.write(`${result.terminalOutput}\n`);

    return { success: result.success };
  } finally {
    await runContext.close();
  }
}
