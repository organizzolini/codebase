// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { YamlLintService } from "./yaml-lint.service";

import type { YamlLintExecutorOptions } from "./yaml-lint.types";
import type { NxExecutorContext } from "@codebase/processes";

/** Runs yamllint over one project, when batching is off or a task stands alone. */
export default async function yamlLintExecutor(
  options: YamlLintExecutorOptions,
  context: NxExecutorContext,
): Promise<{ success: boolean }> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runProject(
    new YamlLintService(nxExecutor),
    options,
    context,
  );
}
