import { Repository } from "typeorm";

import {
  generatedEdgeOf,
  isGraphEntity,
} from "../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";
import { getGraphEdgeMetadata } from "../render/modules/render-entities/render-entities.utilities";

import {
  DEFAULT_PATH_LIMIT,
  DEFAULT_PATH_MAXIMUM_DEPTH,
  graphEdgeSchema,
  GraphRepositoryError,
  graphRepositoryNoEdgeMessage,
  graphRepositoryNoKeyMessage,
  graphRepositoryUndirectedMessage,
} from "./graph-repository.constants";

import type {
  GraphEdgeMetadata,
  GraphEntity,
} from "../render/modules/render-entities/render-entities.types";
import type {
  GraphDirection,
  GraphEdges,
  GraphFindOptions,
  GraphKey,
  GraphNodes,
  GraphPathOptions,
  GraphRepositoryEdge,
  GraphStartedPath,
  GraphStep,
  GraphSubgraph,
} from "./graph-repository.types";
import type {
  EntityManager,
  EntityMetadata,
  EntityTarget,
  ObjectLiteral,
  QueryRunner,
} from "typeorm";

// 🧬 Entities

/**
 * The repository of a node entity and the directed edges joining its rows: a tree, a directed acyclic graph, or one with cycles. It walks the edges `@Graph` generated unless `withEdges` chooses others, and never passes through a node that is not stored.
 */
export class GraphRepository<
  Node extends ObjectLiteral,
> extends Repository<Node> {
  // 🏗 Dependency Injection

  /**
   * Walks the edge `target` generates, if any.
   *
   * @throws GraphRepositoryError when `target` has no single key.
   */
  constructor(
    target: EntityTarget<Node>,
    manager: EntityManager,
    queryRunner?: QueryRunner,
  ) {
    super(target, manager, queryRunner);
    const { name, primaryColumns } = this.metadata;
    const [key, ...otherKeys] = primaryColumns;
    if (key === undefined || otherKeys.length > 0) {
      throw new GraphRepositoryError(graphRepositoryNoKeyMessage(name));
    }
    this.key = key;
    this.edge = isGraphEntity(target)
      ? generatedEdgeOf(target)?.edge
      : undefined;
    this.edgeMetadata = this.edge && getGraphEdgeMetadata(this.edge);
  }

  // 🔐 Private Fields

  /** The entity whose rows are the edges, if any. */
  private readonly edge: GraphEntity | undefined;

  /** What the edge's decorators say of its columns. */
  private readonly edgeMetadata: GraphEdgeMetadata | undefined;

  /** The node's key column. */
  private readonly key: Repository<Node>["metadata"]["primaryColumns"][number];

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The edges walked: their repository, and the quoted names a walk needs. */
  private describeEdges(): GraphEdges {
    const { edge, edgeMetadata, manager } = this;
    const { name } = this.metadata;
    if (edge === undefined || edgeMetadata === undefined) {
      throw new GraphRepositoryError(graphRepositoryNoEdgeMessage(name));
    }
    if (!edgeMetadata.directed) {
      throw new GraphRepositoryError(graphRepositoryUndirectedMessage(name));
    }
    const repository = manager.getRepository<Record<string, unknown>>(edge);
    const { metadata: columns } = repository;
    const nameOf = (property: string): string =>
      this.quote(
        columns.findColumnWithPropertyName(property)?.databaseName ?? property,
      );
    const source = nameOf(edgeMetadata.sourceColumn);
    const target = nameOf(edgeMetadata.targetColumn);

    return {
      columns: edgeMetadata,
      down: [source, target],
      repository,
      table: this.rowsOf(columns),
      up: [target, source],
    };
  }

  /** The nodes one edge from `nodes`. */
  private async findAdjacent(
    nodes: GraphNodes<Node>,
    direction: GraphDirection,
    options: GraphFindOptions<Node> = {},
  ): Promise<Node[]> {
    const keys = this.keysOf(nodes);
    if (keys.length === 0) return [];
    const { [direction]: step, table } = this.describeEdges();
    const [near, far] = step;

    return this.createQueryBuilder("node")
      .setFindOptions(options)
      .andWhere(
        `node.${this.quote(this.key.databaseName)} in (select edge.${far} from ${table} as edge where edge.${near} in (:...graphKeys))`,
      )
      .setParameter("graphKeys", keys)
      .getMany();
  }

  /** The edges on every walk from `source` to `target`. */
  private async findEdgesBetween(
    source: GraphKey,
    target: GraphKey,
  ): Promise<GraphRepositoryEdge[]> {
    const { columns, down, repository, table, up } = this.describeEdges();
    const rows = await repository
      .createQueryBuilder("edge")
      .addCommonTableExpression(this.reachable("below", down, table), "below", {
        columnNames: ["node_id"],
        recursive: true,
      })
      .addCommonTableExpression(this.reachable("above", up, table), "above", {
        columnNames: ["node_id"],
        recursive: true,
      })
      .where(`edge.${down[0]} in (select node_id from below)`)
      .andWhere(`edge.${down[1]} in (select node_id from above)`)
      .setParameters({ aboveKeys: [target], belowKeys: [source] })
      .getMany();

    return this.toEdges(rows, columns);
  }

  /** The nodes reached in `direction` from `nodes` through any number of edges, never `nodes` themselves. */
  private async findReachable(
    nodes: GraphNodes<Node>,
    direction: GraphDirection,
    options: GraphFindOptions<Node> = {},
  ): Promise<Node[]> {
    const keys = this.keysOf(nodes);
    if (keys.length === 0) return [];
    const { [direction]: step, table } = this.describeEdges();
    const key = `node.${this.quote(this.key.databaseName)}`;

    return this.createQueryBuilder("node")
      .addCommonTableExpression(this.reachable("walk", step, table), "walk", {
        columnNames: ["node_id"],
        recursive: true,
      })
      .setFindOptions(options)
      .andWhere(`${key} in (select node_id from walk)`)
      .andWhere(`${key} not in (:...walkKeys)`)
      .setParameter("walkKeys", keys)
      .getMany();
  }

  /** Every node, and every edge joining two of them. */
  private async findStored(
    options: GraphFindOptions<Node>,
  ): Promise<GraphSubgraph<Node>> {
    const { columns, repository } = this.describeEdges();
    const [nodes, rows] = await Promise.all([
      this.find({ ...options }),
      repository.find(),
    ]);
    const stored = new Set(nodes.map((node) => String(this.keyOf(node))));
    const edges = this.toEdges(rows, columns).filter(
      ({ source, target }) =>
        stored.has(String(source)) && stored.has(String(target)),
    );

    return { edges, nodes };
  }

  /** The nodes with no edge to another in `direction`. */
  private async findWithout(
    direction: GraphDirection,
    options: GraphFindOptions<Node> = {},
  ): Promise<Node[]> {
    const { [direction]: step, table } = this.describeEdges();
    const [near, far] = step;
    const key = this.quote(this.key.databaseName);

    return this.createQueryBuilder("node")
      .setFindOptions(options)
      .andWhere(
        `not exists (select 1 from ${table} as edge inner join ${this.rowsOf(this.metadata)} as other on other.${key} = edge.${far} where edge.${near} = node.${key})`,
      )
      .getMany();
  }

  /** `values` by the key `keyOf` gives each, in the order first seen. */
  private groupBy<Value>(
    values: readonly Value[],
    keyOf: (value: Value) => string | undefined,
  ): Map<string | undefined, Value[]> {
    const groups = new Map<string | undefined, Value[]>();
    for (const value of values) {
      const key = keyOf(value);
      const group = groups.get(key) ?? [];
      group.push(value);
      groups.set(key, group);
    }

    return groups;
  }

  /** The key of a node row or of a key. */
  private keyOf(node: GraphKey | Node): GraphKey {
    const value: unknown =
      typeof node === "object" ? this.key.getEntityValue(node) : node;
    if (typeof value === "number" || typeof value === "string") return value;
    throw new GraphRepositoryError(
      graphRepositoryNoKeyMessage(this.metadata.name),
    );
  }

  /** The keys of one node, a key, or a list of either. */
  private keysOf(nodes: GraphNodes<Node>): GraphKey[] {
    const list: readonly (GraphKey | Node)[] = [nodes].flat();

    return list.map((node) => this.keyOf(node));
  }

  /** Each key's component, named by its first key. */
  private labelComponents(
    keys: readonly string[],
    edges: readonly GraphRepositoryEdge[],
  ): Map<string, string> {
    const joined = edges.flatMap(({ source, target }) => [
      [String(source), String(target)] as const,
      [String(target), String(source)] as const,
    ]);
    const neighbors = this.groupBy(joined, ([key]) => key);
    const components = new Map<string, string>();
    for (const first of keys) {
      if (components.has(first)) continue;
      const reached = new Set([first]);
      // A set visits the keys added while it is read.
      for (const key of reached) {
        components.set(key, first);
        for (const [, neighbor] of neighbors.get(key) ?? []) {
          reached.add(neighbor);
        }
      }
    }

    return components;
  }

  /** The fewest edges from each node to `target` past none of `passed`, by key. */
  private measureDistances(
    incoming: ReadonlyMap<string | undefined, GraphRepositoryEdge[]>,
    target: string,
    passed: ReadonlySet<string>,
  ): Map<string, number> {
    const distances = new Map([[target, 0]]);
    // A map visits the entries added while it is read, nearest first.
    for (const [key, distance] of distances) {
      for (const edge of incoming.get(key) ?? []) {
        const source = String(edge.source);
        if (distances.has(source) || passed.has(source)) continue;
        distances.set(source, distance + 1);
      }
    }

    return distances;
  }

  /** Quotes a dotted path the way the connection's driver does. */
  private quote(path: string): string {
    return path
      .split(".")
      .map((part) => this.manager.dataSource.driver.escape(part))
      .join(".");
  }

  /** The recursive query of the stored keys `step` reaches from the nodes named by the parameter `<name>Keys`, themselves included. */
  private reachable(
    name: string,
    [near, far]: GraphStep,
    table: string,
  ): string {
    const key = this.quote(this.key.databaseName);
    const nodeTable = this.rowsOf(this.metadata);

    return `select seed.${key} as node_id from ${nodeTable} as seed where seed.${key} in (:...${name}Keys) union select edge.${far} from ${table} as edge inner join ${name} as step on edge.${near} = step.node_id inner join ${nodeTable} as reached on reached.${key} = edge.${far}`;
  }

  /** The rows of an entity's table that are not deleted. */
  private rowsOf(entity: EntityMetadata): string {
    const { deleteDateColumn, tablePath } = entity;
    const table = this.quote(tablePath);

    return deleteDateColumn === undefined
      ? table
      : `(select * from ${table} where ${this.quote(deleteDateColumn.databaseName)} is null)`;
  }

  /** The paths along `edges` that pass no node twice, shortest first. */
  private searchPaths(
    edges: readonly GraphRepositoryEdge[],
    [source, target]: readonly [GraphKey, GraphKey],
    { limit, maximumDepth }: Required<GraphPathOptions>,
  ): GraphRepositoryEdge[][] {
    const incoming = this.groupBy(edges, (edge) => String(edge.target));
    const outgoing = this.groupBy(edges, (edge) => String(edge.source));
    const paths: GraphRepositoryEdge[][] = [];
    const started: GraphStartedPath[] = [{ length: 0, path: [] }];
    while (paths.length < limit) {
      const path = started.pop()?.path;
      if (path === undefined) break;
      const at = String(path.at(-1)?.target ?? source);
      if (at === String(target)) paths.push(path);
      else {
        const passed = new Set(path.map((edge) => String(edge.source))).add(at);
        const left = this.measureDistances(incoming, String(target), passed);
        // Only a step that can still arrive is kept, so no dead end is walked.
        const steps = (outgoing.get(at) ?? []).flatMap((edge) => {
          const length =
            passed.size + (left.get(String(edge.target)) ?? Infinity);
          const arrives = length <= maximumDepth && length < Infinity;
          return arrives ? [{ length, path: [...path, edge] }] : [];
        });
        started.push(...steps);
        // The shortest go last; of those, the newest, the nearest to arriving.
        started.sort((one, other) => other.length - one.length);
      }
    }

    return paths;
  }

  /** Edge rows as edges, whichever columns hold them. */
  private toEdges(
    rows: readonly Record<string, unknown>[],
    columns: GraphEdgeMetadata,
  ): GraphRepositoryEdge[] {
    const { labelColumn, sourceColumn, targetColumn, weightColumn } = columns;

    return rows.map((row) =>
      graphEdgeSchema.parse({
        label: labelColumn === undefined ? null : row[labelColumn],
        source: row[sourceColumn],
        target: row[targetColumn],
        weight: weightColumn === undefined ? null : row[weightColumn],
      }),
    );
  }

  /** The nodes and edges of each path from `source`. */
  private async toPaths(
    source: GraphKey,
    paths: readonly GraphRepositoryEdge[][],
  ): Promise<GraphSubgraph<Node>[]> {
    if (paths.length === 0) return [];
    const keys = new Set([source, ...paths.flat().map((edge) => edge.target)]);
    const nodes = await this.createQueryBuilder("node")
      .where(`node.${this.key.propertyName} in (:...keys)`, {
        keys: [...keys],
      })
      .getMany();
    const byKey = new Map(
      nodes.map((node) => [String(this.keyOf(node)), node]),
    );

    return paths
      .map((edges) => ({
        edges,
        nodes: [source, ...edges.map(({ target }) => target)]
          .map((key) => byKey.get(String(key)))
          .filter((node) => node !== undefined),
      }))
      .filter(({ edges, nodes: passed }) => passed.length > edges.length);
  }

  // 🌎 Public Methods

  /** Every node above `nodes` through any number of edges, each once, never `nodes` themselves. */
  public async findAncestors(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    return this.findReachable(nodes, "up", options);
  }

  /** The nodes one edge below `nodes`. */
  public async findChildren(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    return this.findAdjacent(nodes, "down", options);
  }

  /** The parts of the graph no edge joins, whichever way edges run: every node once, in two queries. */
  public async findConnectedComponents(
    options: GraphFindOptions<Node> = {},
  ): Promise<GraphSubgraph<Node>[]> {
    const { edges, nodes } = await this.findStored(options);
    const components = this.labelComponents(
      nodes.map((node) => String(this.keyOf(node))),
      edges,
    );
    const nodesByComponent = this.groupBy(nodes, (node) =>
      components.get(String(this.keyOf(node))),
    );
    const edgesByComponent = this.groupBy(edges, ({ source }) =>
      components.get(String(source)),
    );

    return [...nodesByComponent].map(([component, members]) => ({
      edges: edgesByComponent.get(component) ?? [],
      nodes: members,
    }));
  }

  /** Every node beneath `nodes` through any number of edges, each once, never `nodes` themselves. */
  public async findDescendants(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    return this.findReachable(nodes, "down", options);
  }

  /** The nodes with no children. */
  public async findLeaves(options?: GraphFindOptions<Node>): Promise<Node[]> {
    return this.findWithout("down", options);
  }

  /** The nodes one edge above `nodes`. */
  public async findParents(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    return this.findAdjacent(nodes, "up", options);
  }

  /** The paths from `source` down to `target` that pass no node twice, shortest first, within a depth and up to a limit. */
  public async findPaths(
    source: GraphKey | Node,
    target: GraphKey | Node,
    {
      limit = DEFAULT_PATH_LIMIT,
      maximumDepth = DEFAULT_PATH_MAXIMUM_DEPTH,
    }: GraphPathOptions = {},
  ): Promise<GraphSubgraph<Node>[]> {
    const ends = [this.keyOf(source), this.keyOf(target)] as const;
    const edges = await this.findEdgesBetween(...ends);
    const paths = this.searchPaths(edges, ends, { limit, maximumDepth });

    return this.toPaths(ends[0], paths);
  }

  /** The nodes with no parents. */
  public async findRoots(options?: GraphFindOptions<Node>): Promise<Node[]> {
    return this.findWithout("up", options);
  }

  /** A path from `source` down to `target` with the fewest edges, or null. */
  public async findShortestPath(
    source: GraphKey | Node,
    target: GraphKey | Node,
  ): Promise<GraphSubgraph<Node> | null> {
    const [path] = await this.findPaths(source, target, {
      limit: 1,
      maximumDepth: Infinity,
    });

    return path ?? null;
  }

  /** This repository walking the rows of `edge`, an entity marked `@Graph` or `@DirectedAcyclicGraph`. */
  public withEdges(edge: GraphEntity): this {
    return Object.assign(this.extend({}), {
      edge,
      edgeMetadata: getGraphEdgeMetadata(edge),
    });
  }
}
