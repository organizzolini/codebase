// 🏷️ Types

import type {
  MetricRow,
  ProjectFailure,
} from "../../../comparison/comparison.types";
import type { ProjectMetrics } from "@codometer/interface";

/** What the tables are built from. */
export interface RenderProjectsArguments {
  failures: readonly ProjectFailure[];
  /** The table's column headers, which name what the base column holds. */
  header: readonly string[];
  rows: readonly MetricRow[];
  /** Whether a project with no baseline at all is left to a note elsewhere. */
  skipsNewProjects: boolean;
}

/** What the bundle sizes are built from. */
export interface RenderSizesArguments {
  /** Run the baseline came from; unset when there is no run to link. */
  baselineUrl: string | undefined;
  sizes: readonly ProjectMetrics[];
}
