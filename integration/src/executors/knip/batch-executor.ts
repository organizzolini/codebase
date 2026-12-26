// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { KnipService } from "./knip.service";

import type { KnipExecutorOptions } from "./knip.types";
import type { NxBatchParameters, NxBatchResults } from "@codebase/processes";

/** Judges every knip task Nx batched, each passing, failing and caching by itself. */
export default async function knipBatchExecutor(
  ...parameters: NxBatchParameters<KnipExecutorOptions>
): Promise<NxBatchResults> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runBatch(new KnipService(nxExecutor), ...parameters);
}
