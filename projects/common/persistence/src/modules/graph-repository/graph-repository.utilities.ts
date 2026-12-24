import { In } from "typeorm";

import {
  generatedEdgeOf,
  isGraphEntity,
} from "../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";
import { getGraphEdgeMetadata } from "../render/modules/render-entities/render-entities.utilities";

import {
  GraphRepositoryError,
  graphRepositoryNoEdgeMessage,
  graphRepositoryNoKeyMessage,
  graphRepositoryNotFoundMessage,
  graphRepositoryUndirectedMessage,
} from "./graph-repository.constants";

import type {
  GraphEdgeMetadata,
  GraphEntity,
  GraphGeneratedEdge,
} from "../render/modules/render-entities/render-entities.types";
import type {
  GraphAncestorsTree,
  GraphContext,
  GraphDescendantsTree,
  GraphFindOptions,
  GraphKey,
  GraphNavigation,
  GraphNesting,
  GraphNodes,
  GraphRepository,
  GraphSearch,
  GraphTreeSearch,
  GraphWalk,
} from "./graph-repository.types";
import type {
  DataSource,
  EntityTarget,
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
} from "typeorm";

// 🌎 Public Functions

/**
 * A `@Graph` node entity's repository with `TreeRepository`'s walks, plus `getParents`, `getChildren`, `getSiblings` and `isAncestor`.
 * @throws GraphRepositoryError when `entity` has no directed edge.
 */
export function createGraphRepository<Node extends ObjectLiteral>(
  dataSource: DataSource,
  entity: EntityTarget<Node>,
): GraphRepository<Node> {
  const repository = dataSource.getRepository(entity);
  const { edge } = edgeEntityOf(entity, repository.metadata.name);
  const metadata = getGraphEdgeMetadata(edge);
  const context = describeGraph(repository, edge, metadata);

  return repository.extend(navigationOf(context));
}

// 🔏 Private Functions

/** The keys one edge from `keys`, each once. */
async function adjacent<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  keys: readonly GraphKey[],
  [nearColumn, farColumn]: readonly [string, string],
): Promise<GraphKey[]> {
  if (keys.length === 0) return [];
  const rows = await context.edges.find({
    select: { [farColumn]: true },
    where: { [nearColumn]: In([...keys]) },
  });

  return [...new Set(rows.flatMap((row) => row[farColumn] ?? []))];
}

/** The recursive half of a walk: the seeds, then each edge from the nodes found so far. */
function closureSql<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  closure: string,
  [near, far]: readonly [string, string],
): string {
  const key = context.nodeKeyColumn;
  const edges = context.quote(context.edges.metadata.tablePath);

  return `select seed.${key} as node_id from ${context.nodeTable} as seed where seed.${key} in (:...graphSeeds) union select edge.${edgeColumn(context, far)} from ${edges} as edge inner join ${closure} as step on edge.${edgeColumn(context, near)} = step.node_id`;
}

/** What a walk over `entity` needs: both repositories, the key, and the quoted names. */
function describeGraph<Node extends ObjectLiteral>(
  repository: Repository<Node>,
  edge: GraphEntity,
  { directed, sourceColumn, targetColumn }: GraphEdgeMetadata,
): GraphContext<Node> {
  const name = repository.metadata.name;
  if (!directed) {
    throw new GraphRepositoryError(graphRepositoryUndirectedMessage(name));
  }
  const key = keyColumnOf(repository, name);
  const quote = quoter(repository.manager.dataSource);

  return {
    edge,
    edges: repository.manager.getRepository<Record<string, GraphKey>>(edge),
    key,
    name,
    nodeKeyColumn: quote(key.databaseName),
    nodeTable: quote(repository.metadata.tablePath),
    noKeyMessage: graphRepositoryNoKeyMessage(name),
    quote,
    repository,
    sourceColumn,
    targetColumn,
  };
}

/** The quoted database name of an edge property. */
function edgeColumn<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  property: string,
): string {
  return context.quote(
    context.edges.metadata.findColumnWithPropertyName(property)?.databaseName ??
      property,
  );
}

/** The generated edge of `entity`. */
function edgeEntityOf(
  entity: EntityTarget<ObjectLiteral>,
  name: string,
): GraphGeneratedEdge {
  const generated = isGraphEntity(entity) ? generatedEdgeOf(entity) : undefined;
  if (generated === undefined) {
    throw new GraphRepositoryError(graphRepositoryNoEdgeMessage(name));
  }

  return generated;
}

/** Every node `step` reaches from `nodes`, themselves included. */
async function find<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  nodes: GraphNodes<Node>,
  { options, step }: GraphSearch<Node>,
): Promise<Node[]> {
  return walk(context, nodes, { alias: "node", closureAlias: "closure", step })
    .setFindOptions(options ?? {})
    .getMany();
}

/** Whether `nodes` is a list of nodes or keys rather than one. */
function isNodeList<Node extends ObjectLiteral>(
  nodes: GraphNodes<Node>,
): nodes is readonly (GraphKey | Node)[] {
  return Array.isArray(nodes);
}

/** The one primary key column of `repository`. */
function keyColumnOf<Node extends ObjectLiteral>(
  repository: Repository<Node>,
  name: string,
): GraphContext<Node>["key"] {
  const [key, ...otherKeys] = repository.metadata.primaryColumns;
  if (key === undefined || otherKeys.length > 0) {
    throw new GraphRepositoryError(graphRepositoryNoKeyMessage(name));
  }

  return key;
}

/** The key of a node row or of a key. */
function keyOf<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  node: GraphKey | Node,
): GraphKey {
  const value: unknown =
    typeof node === "object" ? context.key.getEntityValue(node) : node;
  if (typeof value === "number" || typeof value === "string") return value;
  throw new GraphRepositoryError(context.noKeyMessage);
}

/** The keys of one node, a key, or a list of either. */
function keysOf<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  nodes: GraphNodes<Node>,
): GraphKey[] {
  return isNodeList(nodes)
    ? nodes.map((node) => keyOf(context, node))
    : [keyOf(context, nodes)];
}

/** The far keys of `links` in the direction of `step`, by near key. */
function linksOf(
  links: readonly Record<string, GraphKey>[],
  [near, far]: readonly [string, string],
): Map<GraphKey, GraphKey[]> {
  const next = new Map<GraphKey, GraphKey[]>();
  for (const link of links) {
    const from = link[near];
    const to = link[far];
    if (from === undefined || to === undefined) continue;
    next.set(from, [...(next.get(from) ?? []), to]);
  }

  return next;
}

/** Every walk, count, query builder and node lookup a graph repository adds. */
function navigationOf<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
): GraphNavigation<Node> {
  return {
    ...queriesOf(context),
    ...searchesOf(context),
    ...relativesOf(context),
  };
}

/** Each of `starts` with what `next` links nested beneath it, a node under several parents once under each, a cycle ended. */
function nestTrees<Node extends ObjectLiteral, Shape extends Node>(
  context: GraphContext<Node>,
  rows: readonly Node[],
  { nest, next, starts }: GraphNesting<Node, Shape>,
): Shape[] {
  const byKey = new Map(rows.map((row) => [keyOf(context, row), row]));
  const build = (key: GraphKey, path: readonly GraphKey[]): Shape[] => {
    const row = byKey.get(key);
    if (row === undefined || path.includes(key)) return [];
    const below = next.get(key) ?? [];

    return [
      nest(
        Object.assign(context.repository.create(), row),
        below.flatMap((found) => build(found, [...path, key])),
      ),
    ];
  };

  return starts.flatMap((start) => build(start, []));
}

/** The nodes with these keys. */
async function nodesOf<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  keys: readonly GraphKey[],
  options?: GraphFindOptions<Node>,
): Promise<Node[]> {
  if (keys.length === 0) return [];

  return context.repository
    .createQueryBuilder("node")
    .setFindOptions(options ?? {})
    .andWhere(`node.${context.key.propertyName} in (:...graphKeys)`, {
      graphKeys: keys,
    })
    .getMany();
}

/** `found` without the nodes the walk started from. */
function otherThan<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  nodes: GraphNodes<Node>,
  found: readonly Node[],
): Node[] {
  const own = keysOf(context, nodes);

  return found.filter((node) => !own.includes(keyOf(context, node)));
}

/** The counts and query builders of the walks. */
function queriesOf<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
): Pick<
  GraphNavigation<Node>,
  | "countAncestors"
  | "countDescendants"
  | "createAncestorsQueryBuilder"
  | "createDescendantsQueryBuilder"
> {
  const up = [context.targetColumn, context.sourceColumn] as const;
  const down = [context.sourceColumn, context.targetColumn] as const;

  return {
    countAncestors: async (nodes) =>
      walk(context, nodes, {
        alias: "node",
        closureAlias: "closure",
        step: up,
      }).getCount(),
    countDescendants: async (nodes) =>
      walk(context, nodes, {
        alias: "node",
        closureAlias: "closure",
        step: down,
      }).getCount(),
    createAncestorsQueryBuilder: (alias, closureAlias, nodes) =>
      walk(context, nodes, { alias, closureAlias, step: up }),
    createDescendantsQueryBuilder: (alias, closureAlias, nodes) =>
      walk(context, nodes, { alias, closureAlias, step: down }),
  };
}

/** Quotes a dotted path the way the connection's driver does. */
function quoter(dataSource: DataSource): GraphContext<ObjectLiteral>["quote"] {
  return (path) =>
    path
      .split(".")
      .map((part) => dataSource.driver.escape(part))
      .join(".");
}

/** The parents, children, siblings and ancestry of a node. */
function relativesOf<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
): Pick<
  GraphNavigation<Node>,
  | "getAncestors"
  | "getChildren"
  | "getDescendants"
  | "getLeaves"
  | "getParents"
  | "getRoots"
  | "getSiblings"
  | "isAncestor"
> {
  const up = [context.targetColumn, context.sourceColumn] as const;
  const down = [context.sourceColumn, context.targetColumn] as const;

  return {
    getAncestors: async (nodes, options) =>
      otherThan(
        context,
        nodes,
        await find(context, nodes, { options, step: up }),
      ),
    getChildren: async (nodes, options) =>
      nodesOf(
        context,
        await adjacent(context, keysOf(context, nodes), down),
        options,
      ),
    getDescendants: async (nodes, options) =>
      otherThan(
        context,
        nodes,
        await find(context, nodes, { options, step: down }),
      ),
    getLeaves: async (options) =>
      withoutEdge(context, context.sourceColumn, options),
    getParents: async (nodes, options) =>
      nodesOf(
        context,
        await adjacent(context, keysOf(context, nodes), up),
        options,
      ),
    getRoots: async (options) =>
      withoutEdge(context, context.targetColumn, options),
    getSiblings: async (nodes, options) => {
      const own = keysOf(context, nodes);
      const parents = await adjacent(context, own, up);
      const siblings = await adjacent(context, parents, down);

      return nodesOf(
        context,
        siblings.filter((sibling) => !own.includes(sibling)),
        options,
      );
    },
    isAncestor: async (ancestor, descendant) =>
      keyOf(context, ancestor) !== keyOf(context, descendant) &&
      walk(context, ancestor, {
        alias: "node",
        closureAlias: "closure",
        step: down,
      })
        .andWhere(`node.${context.key.propertyName} = :graphDescendant`, {
          graphDescendant: keyOf(context, descendant),
        })
        .getExists(),
  };
}

/** The finds and trees of the walks, and the roots and leaves. */
function searchesOf<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
): Pick<
  GraphNavigation<Node>,
  | "findAncestors"
  | "findAncestorsTree"
  | "findDescendants"
  | "findDescendantsTree"
  | "findLeaves"
  | "findRoots"
  | "findTrees"
> {
  const up = [context.targetColumn, context.sourceColumn] as const;
  const down = [context.sourceColumn, context.targetColumn] as const;

  return {
    findAncestors: async (nodes, options) =>
      find(context, nodes, { options, step: up }),
    findAncestorsTree: async (node, options) =>
      tree<Node, GraphAncestorsTree<Node>>(context, node, {
        nest: (copy, parents) => Object.assign(copy, { parents }),
        options,
        step: up,
      }),
    findDescendants: async (nodes, options) =>
      find(context, nodes, { options, step: down }),
    findDescendantsTree: async (node, options) =>
      tree<Node, GraphDescendantsTree<Node>>(context, node, {
        nest: (copy, children) => Object.assign(copy, { children }),
        options,
        step: down,
      }),
    findLeaves: async (options) =>
      withoutEdge(context, context.sourceColumn, options),
    findRoots: async (options) =>
      withoutEdge(context, context.targetColumn, options),
    findTrees: async (options) => {
      const [rows, links] = await Promise.all([
        context.repository.find(options),
        context.edges.find(),
      ]);
      const children = new Set(links.map((link) => link[context.targetColumn]));

      return nestTrees<Node, GraphDescendantsTree<Node>>(context, rows, {
        nest: (copy, below) => Object.assign(copy, { children: below }),
        next: linksOf(links, down),
        starts: rows
          .map((row) => keyOf(context, row))
          .filter((key) => !children.has(key)),
      });
    },
  };
}

/** `node` with what `step` reaches nested beneath it. */
async function tree<Node extends ObjectLiteral, Shape extends Node>(
  context: GraphContext<Node>,
  node: GraphKey | Node,
  { nest, options, step }: GraphTreeSearch<Node, Shape>,
): Promise<Shape> {
  const start = keyOf(context, node);
  const rows = await find<Node>(context, node, { options, step });
  const keys = rows.map((row) => keyOf(context, row));
  const links = await context.edges.find({ where: { [step[0]]: In(keys) } });
  const [found] = nestTrees(context, rows, {
    nest,
    next: linksOf(links, step),
    starts: keys.filter((key) => key === start),
  });
  if (found === undefined) {
    throw new GraphRepositoryError(
      graphRepositoryNotFoundMessage(context.name),
    );
  }

  return found;
}

/** A query of the nodes `step` reaches from `nodes`, themselves included. */
function walk<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  nodes: GraphNodes<Node>,
  { alias, closureAlias, step }: GraphWalk,
): SelectQueryBuilder<Node> {
  const seeds = keysOf(context, nodes);
  const builder = context.repository.createQueryBuilder(alias);
  if (seeds.length === 0) return builder.where("1 = 0");
  const closure = context.quote(closureAlias);

  return builder
    .addCommonTableExpression(
      closureSql(context, closure, step),
      closureAlias,
      {
        columnNames: ["node_id"],
        recursive: true,
      },
    )
    .where(
      `${alias}.${context.key.propertyName} in (select node_id from ${closure})`,
    )
    .setParameter("graphSeeds", seeds);
}

/** The nodes that are never the `end` of an edge. */
async function withoutEdge<Node extends ObjectLiteral>(
  context: GraphContext<Node>,
  end: string,
  options?: GraphFindOptions<Node>,
): Promise<Node[]> {
  return context.repository
    .createQueryBuilder("node")
    .setFindOptions(options ?? {})
    .andWhere((builder) => {
      const edge = builder
        .subQuery()
        .select("1")
        .from(context.edge, "edge")
        .where(
          `edge.${edgeColumn(context, end)} = node.${context.nodeKeyColumn}`,
        )
        .getQuery();

      return `not exists ${edge}`;
    })
    .getMany();
}
