// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { DependencyCruiserService } from "./dependency-cruiser.service";

import type { DependencyCruiserExecutorOptions } from "./dependency-cruiser.types";
import type { NxBatchParameters, NxBatchResults } from "@codebase/processes";

/** Judges every dependency-cruiser task Nx batched, each passing, failing and caching by itself. */
export default async function dependencyCruiserBatchExecutor(
  ...parameters: NxBatchParameters<DependencyCruiserExecutorOptions>
): Promise<NxBatchResults> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runBatch(
    new DependencyCruiserService(nxExecutor),
    ...parameters,
  );
}
