// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { KnipService } from "./knip.service";

import type { KnipExecutorOptions } from "./knip.types";
import type { NxExecutorContext } from "@codebase/processes";

/** Runs knip over one project, when batching is off or a task stands alone. */
export default async function knipExecutor(
  options: KnipExecutorOptions,
  context: NxExecutorContext,
): Promise<{ success: boolean }> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runProject(
    new KnipService(nxExecutor),
    options,
    context,
  );
}
