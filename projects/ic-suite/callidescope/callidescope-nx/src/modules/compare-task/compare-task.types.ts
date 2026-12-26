// 🏷️ Types

import type { CompareExecutorOptions } from "../../executors/compare/executor.types";
import type { ExecutorContext } from "@nx/devkit";

/** One invocation of the compare executor. */
export interface CompareTaskArguments {
  readonly context: ExecutorContext;
  readonly options: CompareExecutorOptions;
}
