// 🛠️ Utilities

import { resolveMeasureTaskService } from "../../plugin-context.utilities";

import type { MeasureExecutorOptions } from "../../modules/measure-task/measure-task.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Fails one project's task when its call stacks break their limits, or writes its reports.
 */
export default async function measureExecutor(
  options: MeasureExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const measureTaskService = await resolveMeasureTaskService();

  return await measureTaskService.runExecutor({ context, options });
}
