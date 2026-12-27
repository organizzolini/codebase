// 🏷️ Types

import type {
  CodependixMeasurement,
  MeasuredNode,
} from "@codependix/interface";

/** What comparing two measurements reads. */
export interface CompareArguments {
  readonly after: CodependixMeasurement;
  readonly before: CodependixMeasurement;
  /** Each project's folder before to its folder after; a deleted one has none. */
  readonly moves: ReadonlyMap<string, string>;
  /** Git's renames, from the path before to the path after. */
  readonly renames: ReadonlyMap<string, string>;
}

/** A cycle of the before side, to match one after against. */
export interface EarlierCycle {
  readonly keys: ReadonlySet<string>;
  readonly members: readonly MeasuredNode[];
}
