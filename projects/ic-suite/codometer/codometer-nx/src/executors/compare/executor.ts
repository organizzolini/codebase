// 🛠️ Utilities

import { CompareTaskService } from "../../modules/compare-task/compare-task.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  CompareExecutorContext,
  CompareExecutorOptions,
} from "../../modules/compare-task/compare-task.types";

/**
 * Reports what a branch changed, as `codometer compare` does, of the whole repository or of
 * one project.
 */
export default async function compareExecutor(
  options: CompareExecutorOptions,
  context: CompareExecutorContext,
): Promise<{ success: boolean }> {
  const runContext = await openRunContext();

  try {
    return await runContext
      .get(CompareTaskService)
      .runExecutor({ context, options });
  } finally {
    await runContext.close();
  }
}
