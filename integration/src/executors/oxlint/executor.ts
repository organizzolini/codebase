// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { OxlintService } from "./oxlint.service";

import type { OxlintExecutorOptions } from "./oxlint.types";
import type { NxExecutorContext } from "@codebase/processes";

/** Runs oxlint over one project, when batching is off or a task stands alone. */
export default async function oxlintExecutor(
  options: OxlintExecutorOptions,
  context: NxExecutorContext,
): Promise<{ success: boolean }> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runProject(
    new OxlintService(nxExecutor),
    options,
    context,
  );
}
