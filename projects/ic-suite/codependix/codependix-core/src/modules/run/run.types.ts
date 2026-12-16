// 🏷️ Types

import type { MapRunResult } from "./modules/graph-run/graph-run.types";
import type {
  BoundaryCheckOutcome,
  UnmatchedSelection,
} from "@codependix/output";

/** What `RunService.mapWorkspace` leaves for its host to log: findings, never log lines. */
export interface MapRun {
  /** What the boundary pass found, when it ran. */
  boundaryOutcome: BoundaryCheckOutcome | undefined;
  /** What the export pass wrote or found stale, when it ran. */
  exportRun: MapRunResult | undefined;
  /** What stopped the run part-way, set apart so a thrown `undefined` still counts. */
  failure: undefined | { readonly error: unknown };
  /** Why the command line cannot be run; empty when it can. */
  rejections: readonly string[];
  /** The projects the boundary pass judged. */
  selectedProjects: readonly { readonly name: string }[];
  /** The `--projects` and `--tags` entries that matched nothing. */
  unmatched: undefined | UnmatchedSelection;
}

/** What `RunService.findPath` leaves for its host to print. */
export interface PathRun {
  /** The rendered report, absent when the command line was rejected. */
  content: string | undefined;
  /** Why the command line cannot be run; empty when it can. */
  rejections: readonly string[];
}
