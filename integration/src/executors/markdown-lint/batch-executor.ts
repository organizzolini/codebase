// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { MarkdownLintService } from "./markdown-lint.service";

import type { MarkdownLintExecutorOptions } from "./markdown-lint.types";
import type { NxBatchParameters, NxBatchResults } from "@codebase/processes";

/** Judges every markdown-lint task Nx batched, each passing, failing and caching by itself. */
export default async function markdownLintBatchExecutor(
  ...parameters: NxBatchParameters<MarkdownLintExecutorOptions>
): Promise<NxBatchResults> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runBatch(
    new MarkdownLintService(nxExecutor),
    ...parameters,
  );
}
