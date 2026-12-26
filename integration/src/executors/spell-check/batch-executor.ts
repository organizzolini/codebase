// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { SpellCheckService } from "./spell-check.service";

import type { SpellCheckExecutorOptions } from "./spell-check.types";
import type { NxBatchParameters, NxBatchResults } from "@codebase/processes";

/** Judges every spell-check task Nx batched, each passing, failing and caching by itself. */
export default async function spellCheckBatchExecutor(
  ...parameters: NxBatchParameters<SpellCheckExecutorOptions>
): Promise<NxBatchResults> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runBatch(
    new SpellCheckService(nxExecutor),
    ...parameters,
  );
}
