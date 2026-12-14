// 🏷️ Types

import type { InstanceFileResults } from "../../validation.types";
import type { MatchedInstance } from "@conformetry/configuration";
import type { ValidationFileResult } from "@conformetry/core";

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
