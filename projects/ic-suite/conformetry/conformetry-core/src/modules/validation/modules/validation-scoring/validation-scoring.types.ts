// 🏷️ Types

import type { MatchedInstance } from "../../../instance-discovery/instance-discovery.types";
import type { InstanceFileResults } from "../../validation.types";
import type {
  InstanceScore,
  RunTotal,
  ScoredFileResult,
  ValidationFileResult,
} from "@conformetry/interface";

/** A run's file results and total, with the figures the report prints. */
export interface ScoredRun {
  readonly fileResults: ScoredFileResult[];
  readonly total: RunTotal;
}

/** Arguments for scoring one matched instance. */
export interface ScoreInstanceArguments {
  readonly fileResults: ValidationFileResult[];
  readonly instance: MatchedInstance;
  /** Run-level threshold, from a `--threshold` flag. The weakest level. */
  readonly runThreshold?: number | undefined;
  readonly totalWeight: number;
}

/** Arguments for scoring every matched instance of a run. */
export interface ScoreInstancesArguments {
  readonly groups: InstanceFileResults[];
  /** Run-level threshold, from a `--threshold` flag. The weakest level. */
  readonly runThreshold?: number | undefined;
}

/** Arguments for adding the report's figures to a run. */
export interface ScoreRunArguments {
  readonly fileResults: ValidationFileResult[];
  readonly scores: InstanceScore[];
}
