// 🏷️ Types

import type { ExecutorContext } from "@nx/devkit";

/** The compare executor's options; Nx numbers digit-only values. */
export interface CompareExecutorOptions {
  readonly base?: number | string | undefined;
  readonly configuration: string;
  readonly head?: number | string | undefined;
  readonly maximumCharacters?: number | string | undefined;
  readonly output?: string | undefined;
  /** The one project compared; every affected project when undefined. */
  readonly projectDirectory?: string | undefined;
}

/** One invocation of the compare executor. */
export interface CompareTaskArguments {
  readonly context: ExecutorContext;
  readonly options: CompareExecutorOptions;
}

/** What one run compares. */
export interface ComparisonSelection {
  base: string | undefined;
  configurationPath: string;
  directories: string[];
  head: string | undefined;
  /** Compared on a side that traces them, which neither may. */
  optionalDirectories?: string[] | undefined;
}
