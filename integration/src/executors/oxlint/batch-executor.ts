// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { OxlintService } from "./oxlint.service";

import type { OxlintExecutorOptions } from "./oxlint.types";
import type { NxBatchParameters, NxBatchResults } from "@codebase/processes";

/** Judges every oxlint task Nx batched, each passing, failing and caching by itself. */
export default async function oxlintBatchExecutor(
  ...parameters: NxBatchParameters<OxlintExecutorOptions>
): Promise<NxBatchResults> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runBatch(
    new OxlintService(nxExecutor),
    ...parameters,
  );
}
