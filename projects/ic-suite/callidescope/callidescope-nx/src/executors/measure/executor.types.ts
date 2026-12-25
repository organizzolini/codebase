// 🏷️ Types

import type { ExecutorContext, TaskGraph } from "@nx/devkit";

/**
 * The arguments Nx calls a batch implementation with.
 *
 * Declared here because Nx types only the single-task signature.
 */
export type MeasureBatchExecutorArguments = [
  taskGraph: TaskGraph,
  options: Record<string, MeasureExecutorOptions>,
  overrides: MeasureExecutorOptions,
  context: ExecutorContext,
];

/** One task's result, as Nx's batch protocol expects it keyed by task id. */
export interface MeasureBatchTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}

/** Options the measure executor accepts. */
export interface MeasureExecutorOptions {
  readonly configuration: string;
  /** False where the configuration excludes the project, so a check has nothing to do. */
  readonly covered?: boolean | undefined;
  /** Nx project names to measure, replacing the target's own project. */
  readonly projects?: string[] | undefined;
  /** Nx project tags to measure, selecting a project carrying any of them. */
  readonly tags?: string[] | undefined;
  /** Widen the selection along the Nx dependency graph. Defaults to true. */
  readonly withDependencies?: boolean | undefined;
  /** Whether a `write` with no project named covers the whole workspace. */
  readonly workspace?: boolean | undefined;
  /** Write the reports, in place of failing on broken limits alone. */
  readonly write?: boolean | undefined;
}
