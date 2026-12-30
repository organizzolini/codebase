// 🛠️ Utilities

import { CompareTaskService } from "../../modules/compare-task/compare-task.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type { CompareExecutorOptions } from "../../modules/compare-task/compare-task.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Reports how the dependencies changed since a base ref, of one project or of every affected one. It passes whatever changed.
 */
export default async function compareExecutor(
  options: CompareExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const runContext = await openRunContext();

  try {
    await runContext.get(CompareTaskService).runExecutor({ context, options });
  } finally {
    await runContext.close();
  }

  return { success: true };
}
