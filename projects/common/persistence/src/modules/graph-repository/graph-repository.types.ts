// 🏷️ Types

import type { GraphEdgeMetadata } from "../render/modules/render-entities/render-entities.types";
import type { FindManyOptions, ObjectLiteral, Repository } from "typeorm";

/** The way a step goes: to the parents or the children. */
export type GraphDirection = "down" | "up";

/** The edge table a graph is walked by, its names quoted. */
export interface GraphEdges {
  /** The edge's properties by role. */
  readonly columns: GraphEdgeMetadata;

  /** The step from a parent to its children. */
  readonly down: GraphStep;

  /** The edge entity's repository. */
  readonly repository: Repository<Record<string, unknown>>;

  /** The edge table's name. */
  readonly table: string;

  /** The step from a child to its parents. */
  readonly up: GraphStep;
}

/** The find options a method forwards to its node query, bar `where`. */
export type GraphFindOptions<Node extends ObjectLiteral> = Pick<
  FindManyOptions<Node>,
  "order" | "relations" | "select"
>;

/** The primary key of a graph node. */
export type GraphKey = number | string;

/** A node, its key, or a list of either to start from. */
export type GraphNodes<Node extends ObjectLiteral> =
  | GraphKey
  | Node
  | readonly (GraphKey | Node)[];

/** How far `findPaths` looks, and for how many. */
export interface GraphPathOptions {
  /** The most paths to return; defaults to 100. */
  readonly limit?: number;

  /** The most edges in a path; defaults to 16. */
  readonly maximumDepth?: number;
}

/** One edge, whichever table stores it. */
export interface GraphRepositoryEdge {
  readonly label: null | string;
  readonly source: GraphKey;
  readonly target: GraphKey;
  readonly weight: null | number;
}

/** A path begun, and the edges the shortest finish makes it. */
export interface GraphStartedPath {
  readonly length: number;
  readonly path: GraphRepositoryEdge[];
}

/** The quoted edge columns a step leaves by, then reaches. */
export type GraphStep = readonly [string, string];

/** Part of a graph: some nodes, and the edges joining them. */
export interface GraphSubgraph<Node extends ObjectLiteral> {
  readonly edges: GraphRepositoryEdge[];
  readonly nodes: Node[];
}
