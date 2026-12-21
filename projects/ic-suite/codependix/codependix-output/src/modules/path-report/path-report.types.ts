// 🏷️ Types

import type { PATH_FORMAT_NAMES } from "./path-report.constants";
import type { CombinedPathResults } from "@codependix/interface";

/** What `--format` prints for a path query. */
export type PathFormat = (typeof PATH_FORMAT_NAMES)[number];

/** Arguments for rendering path query results. */
export interface PathReportArguments {
  format: PathFormat;
  results: CombinedPathResults;
}
