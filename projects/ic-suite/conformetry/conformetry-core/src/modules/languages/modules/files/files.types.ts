// 🏷️ Types

import type { MatchedInstance } from "../../../instance-discovery/instance-discovery.types";
import type {
  ConformetryDifference,
  ValidationFileResult,
} from "@conformetry/interface";

/** Arguments for checking matched instances against the templates they matched. */
export interface CheckInstanceFilesArguments {
  readonly instances: MatchedInstance[];
}

/** Existence-pass findings; the total counts every declared file. */
export interface FilesCheckResult {
  readonly fileResults: ValidationFileResult[];
  /** One requirement per file the matched templates declare. */
  readonly totalWeight: number;
}

/** An error this pass always weighs, so `weight` is never optional. */
export interface WeighedConformetryDifference extends ConformetryDifference {
  readonly weight: number;
}
