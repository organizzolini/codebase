// 🏷️ Types

import type {
  CodependixMeasurement,
  MeasuredNode,
} from "@codependix/interface";

/** What comparing two measurements reads. */
export interface CompareArguments {
  readonly after: CodependixMeasurement;
  readonly before: CodependixMeasurement;
  /** Git's renames, from the path before to the path after. */
  readonly renames: ReadonlyMap<string, string>;
}

/** A cycle of the before side, to match one after against. */
export interface EarlierCycle {
  readonly keys: ReadonlySet<string>;
  readonly members: readonly MeasuredNode[];
}
