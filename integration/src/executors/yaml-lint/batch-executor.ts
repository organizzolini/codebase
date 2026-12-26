// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { YamlLintService } from "./yaml-lint.service";

import type { YamlLintExecutorOptions } from "./yaml-lint.types";
import type { NxBatchParameters, NxBatchResults } from "@codebase/processes";

/** Judges every yaml-lint task Nx batched, each passing, failing and caching by itself. */
export default async function yamlLintBatchExecutor(
  ...parameters: NxBatchParameters<YamlLintExecutorOptions>
): Promise<NxBatchResults> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runBatch(
    new YamlLintService(nxExecutor),
    ...parameters,
  );
}
