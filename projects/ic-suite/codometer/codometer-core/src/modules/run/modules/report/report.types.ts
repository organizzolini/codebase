// 🏷️ Types

import type {
  EvaluatedLimit,
  TargetMetricIndex,
} from "../../../measure/modules/limits/limits.types";
import type { ReportFailure } from "@codometer/interface";

/** Arguments accepted when building the report from one measurement. */
export interface BuildReportArguments {
  failures: readonly ReportFailure[];
  /** Every metric each measured target counted, target by target. */
  indexes: ReadonlyMap<string, TargetMetricIndex>;
  limits: readonly EvaluatedLimit[];
}
