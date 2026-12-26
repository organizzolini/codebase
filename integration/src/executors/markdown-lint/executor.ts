// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { MarkdownLintService } from "./markdown-lint.service";

import type { MarkdownLintExecutorOptions } from "./markdown-lint.types";
import type { NxExecutorContext } from "@codebase/processes";

/** Runs markdownlint-cli2 over one project, when batching is off or a task stands alone. */
export default async function markdownLintExecutor(
  options: MarkdownLintExecutorOptions,
  context: NxExecutorContext,
): Promise<{ success: boolean }> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runProject(
    new MarkdownLintService(nxExecutor),
    options,
    context,
  );
}
