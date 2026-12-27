// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { OxfmtService } from "./oxfmt.service";

import type { OxfmtExecutorOptions } from "./oxfmt.types";
import type { NxExecutorContext } from "@codebase/processes";

/** Runs oxfmt over one project, when batching is off or a task stands alone. */
export default async function oxfmtExecutor(
  options: OxfmtExecutorOptions,
  context: NxExecutorContext,
): Promise<{ success: boolean }> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runProject(
    new OxfmtService(nxExecutor),
    options,
    context,
  );
}
