// 🏷️ Types

import type { GraphEntity } from "../render/modules/render-entities/render-entities.types";
import type {
  FindManyOptions,
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
} from "typeorm";

/** A node with the nodes above it nested under `parents`; a node with several parents lists each. */
export type GraphAncestorsTree<Node extends ObjectLiteral> = Node & {
  parents: GraphAncestorsTree<Node>[];
};

/** What a walk over one graph entity needs: its repositories, key and quoted names. */
export interface GraphContext<Node extends ObjectLiteral> {
  /** The generated edge entity. */
  readonly edge: GraphEntity;

  /** The edge entity's repository. */
  readonly edges: Repository<Record<string, GraphKey>>;

  /** The node's primary key column. */
  readonly key: Repository<Node>["metadata"]["primaryColumns"][number];

  /** The node entity's name. */
  readonly name: string;

  /** The quoted key column of the node table. */
  readonly nodeKeyColumn: string;

  /** The quoted node table path. */
  readonly nodeTable: string;

  /** The error message for a node without a usable key. */
  readonly noKeyMessage: string;

  /** Quotes a dotted path for the driver. */
  readonly quote: (path: string) => string;

  /** The node entity's repository. */
  readonly repository: Repository<Node>;

  /** The edge property of a parent. */
  readonly sourceColumn: string;

  /** The edge property of a child. */
  readonly targetColumn: string;
}

/** A node with the nodes beneath it nested under `children`; a node under several parents appears under each. */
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

/**
 * What a `@Graph` node repository adds to `Repository`, shaped as TypeORM's
 * `TreeRepository` is: a walk includes the node it starts from, and a tree
 * nests `children` (or `parents`, since a node may have several). Every walk
 * ends on a cycle.
 */
export interface GraphNavigation<Node extends ObjectLiteral> {
  /** The number of nodes above `nodes`, themselves included. */
  countAncestors: (nodes: GraphNodes<Node>) => Promise<number>;

  /** The number of nodes beneath `nodes`, themselves included. */
  countDescendants: (nodes: GraphNodes<Node>) => Promise<number>;

  /** A query of the nodes above `nodes`, themselves included, over the recursive set `closureAlias`. */
  createAncestorsQueryBuilder: (
    alias: string,
    closureAlias: string,
    nodes: GraphNodes<Node>,
  ) => SelectQueryBuilder<Node>;

  /** A query of the nodes beneath `nodes`, themselves included, over the recursive set `closureAlias`. */
  createDescendantsQueryBuilder: (
    alias: string,
    closureAlias: string,
    nodes: GraphNodes<Node>,
  ) => SelectQueryBuilder<Node>;

  /** Every node above `nodes`, themselves included. */
  findAncestors: (
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ) => Promise<Node[]>;

  /** The node with its parents nested above it, through to the roots. */
  findAncestorsTree: (
    node: GraphKey | Node,
    options?: GraphFindOptions<Node>,
  ) => Promise<GraphAncestorsTree<Node>>;

  /** Every node beneath `nodes`, themselves included. */
  findDescendants: (
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ) => Promise<Node[]>;

  /** The node with its children nested beneath it, through to the leaves. */
  findDescendantsTree: (
    node: GraphKey | Node,
    options?: GraphFindOptions<Node>,
  ) => Promise<GraphDescendantsTree<Node>>;

  /** The nodes with no children. */
  findLeaves: (options?: GraphFindOptions<Node>) => Promise<Node[]>;

  /** The nodes with no parents. */
  findRoots: (options?: GraphFindOptions<Node>) => Promise<Node[]>;

  /** Every node above `nodes`, never `nodes` themselves. */
  getAncestors: (
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ) => Promise<Node[]>;

  /** The nodes the given ones refine into, one edge down. */
  getChildren: (
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ) => Promise<Node[]>;

  /** Every node beneath `nodes`, never `nodes` themselves. */
  getDescendants: (
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ) => Promise<Node[]>;

  /** The nodes with no children; `findLeaves` by the other name. */
  getLeaves: (options?: GraphFindOptions<Node>) => Promise<Node[]>;

  /** The nodes the given ones refine, one edge up. */
  getParents: (
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ) => Promise<Node[]>;

  /** The nodes with no parents; `findRoots` by the other name. */
  getRoots: (options?: GraphFindOptions<Node>) => Promise<Node[]>;

  /** The other children of the given nodes' parents, never the given nodes. */
  getSiblings: (
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ) => Promise<Node[]>;

  /** Whether `ancestor` lies above `descendant` through any number of edges; a node is not its own ancestor. */
  isAncestor: (
    ancestor: GraphKey | Node,
    descendant: GraphKey | Node,
  ) => Promise<boolean>;
}

/** A node row, its key, or several of either: the nodes a walk starts from. */
export type GraphNodes<Node extends ObjectLiteral> =
  | GraphKey
  | Node
  | readonly (GraphKey | Node)[];

/** A node repository that also walks its graph. */
export type GraphRepository<Node extends ObjectLiteral> =
  GraphNavigation<Node> & Repository<Node>;

/** What a find walks: the edge properties it follows, and the options its query forwards. */
export interface GraphSearch<Node extends ObjectLiteral> {
  /** The find options for the node query. */
  readonly options?: GraphFindOptions<Node> | undefined;

  /** The edge property it leaves by, then the one it arrives at. */
  readonly step: readonly [string, string];
}

/** A search that also nests what it finds. */
export interface GraphTreeSearch<
  Node extends ObjectLiteral,
  Shape extends Node,
> extends GraphSearch<Node> {
  /** Copies a node with the nodes beneath it nested. */
  readonly nest: (copy: Node, nested: Shape[]) => Shape;
}

/** How one walk's query is named and which way it goes. */
export interface GraphWalk {
  /** The alias of the nodes selected. */
  readonly alias: string;

  /** The alias of the recursive set. */
  readonly closureAlias: string;

  /** The edge property it leaves by, then the one it arrives at. */
  readonly step: readonly [string, string];
}
