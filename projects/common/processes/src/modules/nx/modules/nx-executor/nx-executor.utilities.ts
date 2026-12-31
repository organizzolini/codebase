// 🛠️ Utilities

import { ExecutionService } from "../../../execution/execution.service";

import { NxExecutorService } from "./nx-executor.service";

import type {
  NxBatchParameters,
  NxBatchResults,
  NxExecutorContext,
  NxTool,
} from "./nx-executor.types";

// 🌎 Public Functions

/** The executor Nx calls for every task of a tool it batched. */
export function createBatchExecutor<Options>(
  Tool: new (nxExecutor: NxExecutorService) => NxTool<Options>,
): (...parameters: NxBatchParameters<Options>) => Promise<NxBatchResults> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return async (...parameters) =>
    await nxExecutor.runBatch(new Tool(nxExecutor), ...parameters);
}

/** The executor Nx calls for one project, when batching is off or a task stands alone. */
export function createProjectExecutor<Options>(
  Tool: new (nxExecutor: NxExecutorService) => NxTool<Options>,
): (
  options: Options,
  context: NxExecutorContext,
) => Promise<{ success: boolean }> {
  const nxExecutor = new NxExecutorService(new ExecutionService());

  return async (options, context) =>
    await nxExecutor.runProject(new Tool(nxExecutor), options, context);
}

// 🔏 Private Functions
