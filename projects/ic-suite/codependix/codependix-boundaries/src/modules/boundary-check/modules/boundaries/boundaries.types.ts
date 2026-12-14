// 🏷️ Types

import type { BoundaryEdge, BoundaryGraph } from "../../boundary-check.types";
import type { CodependixBoundaryRule } from "@codependix/configuration";

/** One graph cycle; `source` and `target` are its closing edge. */
export interface BoundaryCycle {
  /** The whole path, with the closing node repeated at the end. */
  readonly path: readonly string[];
  readonly source: string;
  readonly target: string;
}

/** Bookkeeping of one depth-first cycle walk, passed as one object. */
export interface CycleWalkState {
  /** Every cycle found so far. */
  readonly cycles: BoundaryCycle[];
  /** Node-set keys of the cycles already recorded, so rotations dedupe. */
  readonly keys: Set<string>;
  /** The nodes on the current path, as a set, for constant-time lookup. */
  readonly onStack: Set<string>;
  /** The nodes on the current path, in order. */
  readonly stack: string[];
  /** Nodes whose whole subtree has been walked. */
  readonly visited: Set<string>;
}

/** Arguments accepted when judging one graph against one level's rules. */
export interface EvaluateBoundariesArguments {
  readonly graph: BoundaryGraph;
  readonly rules: readonly CodependixBoundaryRule[];
}

/** Arguments accepted when finding the cycles in a graph. */
export interface FindCyclesArguments {
  readonly edges: readonly BoundaryEdge[];
  /** The nodes a cycle must lie entirely within. */
  readonly nodeIds: ReadonlySet<string>;
}
