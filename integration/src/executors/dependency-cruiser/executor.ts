// 🛠️ Utilities

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { DependencyCruiserService } from "./dependency-cruiser.service";

import type { DependencyCruiserExecutorOptions } from "./dependency-cruiser.types";
import type { NxExecutorContext } from "@codebase/processes";

/** Runs dependency-cruiser over one project, when batching is off or a task stands alone. */
export default async function dependencyCruiserExecutor(
  options: DependencyCruiserExecutorOptions,
  context: NxExecutorContext,
): Promise<{ success: boolean }> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return await nxExecutor.runProject(
    new DependencyCruiserService(nxExecutor),
    options,
    context,
  );
}
