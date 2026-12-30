// 🏷️ Types

import type { ExecutorContext, TaskGraph } from "@nx/devkit";

/** A check already answered, or what there is left to trace. */
export type CheckSelection =
  | {
      readonly answer: MeasureBatchTaskResult;
    }
  | {
      readonly configurationPath: string;
      /** Every project when empty. */
      readonly directories: string[];
      /** Every project traced when undefined. */
      readonly judgedProjectNames: string[] | undefined;
    };

/** A batch implementation's arguments, untyped by Nx. */
export type MeasureBatchExecutorArguments = [
  taskGraph: TaskGraph,
  options: Record<string, MeasureExecutorOptions>,
  overrides: MeasureExecutorOptions,
  context: ExecutorContext,
];

/** One task's result, keyed by task id in Nx's batches. */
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
  /** Whether a run with no project named covers the whole workspace. */
  readonly workspace?: boolean | undefined;
  /** Write the reports, in place of failing on broken limits alone. */
  readonly write?: boolean | undefined;
}
