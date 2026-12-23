// 🏷️ Types

import type {
  MetricRow,
  ProjectFailure,
} from "../../../comparison/comparison.types";

/** What the tables are built from. */
export interface RenderProjectsArguments {
  failures: readonly ProjectFailure[];
  rows: readonly MetricRow[];
}
