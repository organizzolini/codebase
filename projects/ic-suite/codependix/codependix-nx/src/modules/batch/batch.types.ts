// 🏷️ Types

import type { GateOptions, GateVerdict } from "../gate/gate.types";
import type { MeasureRun } from "@codependix/core";
import type { MeasureCommandOptions } from "@codependix/interface";

/** Tasks of a batch that one boundary check can judge together. */
export interface GateRunGroup {
  readonly configuration: string;
  readonly dependencies: boolean;
  readonly tasks: RunGateBatchTask[];
}

/** The runs a batch makes, and the tasks settled without one. */
export interface PlannedBatch {
  readonly runs: PlannedRun[];
  readonly settled: Record<string, GateVerdict>;
}

/** One run a batch makes, and the tasks it judges. */
export interface PlannedRun {
  readonly options: MeasureCommandOptions;
  /** Whether each task is judged by the findings charged to its own project. */
  readonly shared: boolean;
  readonly tasks: RunGateBatchTask[];
}

/** Arguments for planning the runs that judge several tasks of this gate. */
export interface PlanRunsArguments {
  readonly tasks: readonly RunGateBatchTask[];
  readonly workspaceRoot: string;
}

/** One task of a gate batch. */
export interface RunGateBatchTask {
  /** Whether Nx caches the target this task runs as. */
  readonly cached: boolean;
  /**
   * The workspace configuration this task is judged against, resolved by the
   * executor so a batch never reads `nx.json`.
   */
  readonly configurationPath: string;
  /** Nx's id for the task, which the result is keyed by. */
  readonly id: string;
  readonly options: GateOptions;
  /** The project the task's target belongs to. */
  readonly project: string;
}

/** Arguments for settling a planned run's tasks. */
export interface SettleRunArguments {
  readonly planned: PlannedRun;
  readonly run: MeasureRun;
}
