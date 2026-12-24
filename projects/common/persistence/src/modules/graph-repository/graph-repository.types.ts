// 🏷️ Types

import type { FindManyOptions, ObjectLiteral } from "typeorm";

/** A node with its ancestors nested under `parents`, one entry per parent. */
export type GraphAncestorsTree<Node extends ObjectLiteral> = Node & {
  parents: GraphAncestorsTree<Node>[];
};

/** A node with its descendants nested under `children`, one entry per parent. */
export type GraphDescendantsTree<Node extends ObjectLiteral> = Node & {
  children: GraphDescendantsTree<Node>[];
};

/** The find options a walk forwards to its node query, bar `where`. */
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

/** The edge property a walk leaves by, then the one it reaches. */
export type GraphStep = readonly [string, string];

/** Where a nested walk starts, its direction, and how it nests. */
export interface GraphTreeWalk<Node extends ObjectLiteral, Shape extends Node> {
  /** Puts the nested nodes on a copy of a row. */
  readonly nest: (copy: Node, nested: Shape[]) => Shape;

  /** The keys it starts from. */
  readonly starts: readonly GraphKey[];

  /** Which way it goes. */
  readonly step: GraphStep;
}
