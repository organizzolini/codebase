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
  /** Why the command line cannot be run; absent when it can. */
  rejection: RunRejection | undefined;
  /** The projects the boundary pass judged. */
  selectedProjects: readonly { readonly name: string }[];
  /** The `--projects` and `--tags` entries that matched nothing. */
  unmatched: undefined | UnmatchedSelection;
}

/** What `RunService.findPath` leaves for its host to print: the rendered report, or why not. */
export type PathRun =
  | { content: string; rejection: undefined }
  | { content: undefined; rejection: RunRejection };

/** Why a run was refused: which kind of mistake, and every reason at once. */
export interface RunRejection {
  readonly kind: "command-line" | "configuration";
  readonly reasons: readonly string[];
}
