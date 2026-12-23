// 🏷️ Types

import type { ReportLimit, ReportMetric } from "@codometer/interface";

/** A metric past a limit, and the project holding it. */
export interface BreachedMetric {
  limit: ReportLimit;
  metric: ReportMetric;
  project: string;
}
