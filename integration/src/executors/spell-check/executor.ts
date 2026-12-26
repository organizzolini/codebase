// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { SpellCheckService } from "./spell-check.service";

import type { SpellCheckExecutorOptions } from "./spell-check.types";
import type { NxExecutorContext } from "@codebase/processes";

/** Runs cspell over one project, when batching is off or a task stands alone. */
export default async function spellCheckExecutor(
  options: SpellCheckExecutorOptions,
  context: NxExecutorContext,
): Promise<{ success: boolean }> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runProject(
    new SpellCheckService(nxExecutor),
    options,
    context,
  );
}
