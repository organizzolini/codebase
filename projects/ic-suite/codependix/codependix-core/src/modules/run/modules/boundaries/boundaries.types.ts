import type {
  CodependixBoundaryLevel,
  CodependixBoundaryRule,
} from "@codependix/interface";
// 🏷️ Types

/** One graph cycle; `source` and `target` are its closing edge. */
export interface BoundaryCycle {
  /** The whole path, with the closing node repeated at the end. */
  readonly path: readonly string[];
  readonly source: string;
  readonly target: string;
}

/** One dependency edge; `implicit` marks Nx `implicitDependencies`. */
export interface BoundaryEdge {
  readonly implicit?: boolean | undefined;
  readonly source: string;
  readonly target: string;
}

/** A built graph, reduced to what rule evaluation needs. */
export interface BoundaryGraph {
  readonly edges: readonly BoundaryEdge[];
  /** Which of codependix's four levels this graph was built at. */
  readonly level: CodependixBoundaryLevel;
  readonly nodes: readonly BoundaryNode[];
  /**
   * What the graph covers: an Nx project name, or the workspace.
   * Reported beside each violation, since file paths alone omit the project.
   */
  readonly scope: string;
}

/** One graph node; levels carry different optional fields. */
export interface BoundaryNode {
  readonly id: string;
  readonly path?: string | undefined;
  readonly project?: string | undefined;
  readonly tags?: readonly string[] | undefined;
}

/** What one pass gathering strongly connected sets carries. */
export interface ComponentWalkState {
  readonly adjacency: ReadonlyMap<string, readonly string[]>;
  readonly components: string[][];
  /** The nodes not yet in a component, in the order reached. */
  readonly open: Set<string>;
  /** When each node was first reached. */
  readonly orders: Map<string, number>;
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
