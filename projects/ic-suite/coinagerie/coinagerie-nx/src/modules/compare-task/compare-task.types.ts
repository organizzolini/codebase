// 🏷️ Types

import type { ExecutorContext } from "@nx/devkit";

/** The compare executor's options; Nx numbers digit-only values. */
export interface CompareExecutorOptions {
  readonly base?: number | string | undefined;
  readonly head?: number | string | undefined;
  readonly maximumCharacters?: number | string | undefined;
  readonly output?: string | undefined;
  /** Required. Each project's configuration, relative to its root. */
  readonly projectConfigurationPath: string;
  /** The one project compared; every affected project when undefined. */
  readonly projectDirectory?: string | undefined;
}

/** One invocation of the compare executor. */
export interface CompareTaskArguments {
  readonly context: ExecutorContext;
  readonly options: CompareExecutorOptions;
}
