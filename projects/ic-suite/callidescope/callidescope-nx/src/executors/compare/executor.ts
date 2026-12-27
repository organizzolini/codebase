// 🛠️ Utilities

import { resolveCompareTaskService } from "../../plugin-context.utilities";

import type { CompareExecutorOptions } from "../../modules/compare-task/compare-task.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Reports how the call stacks changed since a base ref, of one project or of every affected one. It passes whatever changed.
 */
export default async function compareExecutor(
  options: CompareExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const compareTaskService = await resolveCompareTaskService();

  return await compareTaskService.runExecutor({ context, options });
}
