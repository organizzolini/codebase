// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { OxfmtService } from "./oxfmt.service";

import type { OxfmtExecutorOptions } from "./oxfmt.types";
import type { NxBatchParameters, NxBatchResults } from "@codebase/processes";

/** Judges every oxfmt task Nx batched, each passing, failing and caching by itself. */
export default async function oxfmtBatchExecutor(
  ...parameters: NxBatchParameters<OxfmtExecutorOptions>
): Promise<NxBatchResults> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runBatch(new OxfmtService(nxExecutor), ...parameters);
}
