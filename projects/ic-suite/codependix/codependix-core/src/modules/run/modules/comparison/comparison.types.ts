// 🏷️ Types

import type { Moves } from "@codebase/processes";
import type {
  CodependixMeasurement,
  MeasuredNode,
} from "@codependix/interface";

/** What comparing two measurements reads. */
export interface CompareArguments {
  readonly after: CodependixMeasurement;
  readonly before: CodependixMeasurement;
  /** Each project's folder before to its folder after; a deleted one has none. */
  readonly moves: Moves;
  /** The path each moved file had, to the one it has; none when gone with its project. */
  readonly renames: Moves;
}

/** A cycle of the before side, to match one after against. */
export interface EarlierCycle {
  readonly keys: ReadonlySet<string>;
  readonly members: readonly MeasuredNode[];
}

/** Gives the name a node of either side is matched by. */
export type IdentifyNode = (node: MeasuredNode) => string;
