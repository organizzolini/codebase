// 🏷️ Types

import type { MeasureRunResult } from "./modules/graph-run/graph-run.types";
import type { RunRejection } from "@codependix/interface";
import type {
  BoundaryCheckOutcome,
  UnmatchedSelection,
} from "@codependix/output";

/** What `RunService.measureWorkspace` leaves for its host to log. */
export interface MeasureRun {
  /** What the boundary pass found, when it ran. */
  boundaryOutcome: BoundaryCheckOutcome | undefined;
  /** What the export pass wrote or found stale, when it ran. */
  exportRun: MeasureRunResult | undefined;
  /** A tool fault that stopped the run. */
  failure: undefined | { readonly error: unknown };
  /** Why the run was refused; absent when it ran. */
  rejection: RunRejection | undefined;
  /** The projects the boundary pass judged. */
  selectedProjects: readonly { readonly name: string }[];
  /** The `--projects` and `--tags` entries that matched nothing. */
  unmatched: undefined | UnmatchedSelection;
}

/** What `findPath` leaves for its host: a report, or a rejection. */
export type PathRun =
  | { content: string; rejection: undefined }
  | { content: undefined; rejection: RunRejection };
