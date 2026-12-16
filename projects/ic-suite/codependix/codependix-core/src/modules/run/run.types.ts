// 🏷️ Types

import type { MapRunResult } from "./modules/graph-run/graph-run.types";
import type {
  BoundaryCheckOutcome,
  UnmatchedSelection,
} from "@codependix/output";

/**
 * What `RunService.mapWorkspace` leaves for its host to log: findings, never log lines. A user
 * refusal is the `rejection`; `failure` is only a fault in the tool.
 */
export interface MapRun {
  /** What the boundary pass found, when it ran. */
  boundaryOutcome: BoundaryCheckOutcome | undefined;
  /** What the export pass wrote or found stale, when it ran. */
  exportRun: MapRunResult | undefined;
  /** A tool fault that stopped the run, never a user refusal; a thrown `undefined` counts. */
  failure: undefined | { readonly error: unknown };
  /** Why the run was refused, whatever the user got wrong; absent when it ran. */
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

/** Why a run was refused, with every reason. */
export interface RunRejection {
  readonly kind: "command-line" | "configuration";
  readonly reasons: readonly string[];
}
