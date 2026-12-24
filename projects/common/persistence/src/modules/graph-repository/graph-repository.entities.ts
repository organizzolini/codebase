import { In, Repository } from "typeorm";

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

import type { GraphEntity } from "../render/modules/render-entities/render-entities.types";
import type {
  GraphAncestorsTree,
  GraphDescendantsTree,
  GraphFindOptions,
  GraphKey,
  GraphNodes,
  GraphStep,
  GraphTreeWalk,
} from "./graph-repository.types";
import type {
  EntityManager,
  EntityTarget,
  ObjectLiteral,
  QueryRunner,
  SelectQueryBuilder,
} from "typeorm";

// 🧬 Entities

/**
 * The repository of a `@Graph` node entity, walking its generated edges as TypeORM's `TreeRepository` walks a `@Tree`. TypeORM constructs it again inside a transaction, so it injects nothing.
 */
export class GraphRepository<
  Node extends ObjectLiteral,
> extends Repository<Node> {
  // 🏗 Dependency Injection

  /** @throws GraphRepositoryError when `target` has no directed edge or no single key. */
  constructor(
    target: EntityTarget<Node>,
    manager: EntityManager,
    queryRunner?: QueryRunner,
  ) {
    super(target, manager, queryRunner);
    const { name, primaryColumns } = this.metadata;
    const generated = isGraphEntity(target)
      ? generatedEdgeOf(target)
      : undefined;
    if (generated === undefined) {
      throw new GraphRepositoryError(graphRepositoryNoEdgeMessage(name));
    }
    const { directed, sourceColumn, targetColumn } = getGraphEdgeMetadata(
      generated.edge,
    );
    if (!directed) {
      throw new GraphRepositoryError(graphRepositoryUndirectedMessage(name));
    }
    const [key, ...otherKeys] = primaryColumns;
    if (key === undefined || otherKeys.length > 0) {
      throw new GraphRepositoryError(graphRepositoryNoKeyMessage(name));
    }
    this.edge = generated.edge;
    this.key = key;
    this.down = [sourceColumn, targetColumn];
    this.up = [targetColumn, sourceColumn];
  }

  // 🔐 Private Fields

  /** The step from a parent to its children. */
  private readonly down: GraphStep;

  /** The generated edge entity. */
  private readonly edge: GraphEntity;

  /** The node's primary key column. */
  private readonly key: Repository<Node>["metadata"]["primaryColumns"][number];

  /** The step from a child to its parents. */
  private readonly up: GraphStep;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The keys one edge from `keys`, each once. */
  private async adjacent(
    keys: readonly GraphKey[],
    [near, far]: GraphStep,
  ): Promise<GraphKey[]> {
    if (keys.length === 0) return [];
    const rows = await this.edges().find({
      select: { [far]: true },
      where: { [near]: In([...keys]) },
    });

    return [...new Set(rows.flatMap((row) => row[far] ?? []))];
  }

  /** The quoted database name of an edge property. */
  private edgeColumn(property: string): string {
    const column = this.edges().metadata.findColumnWithPropertyName(property);

    return this.quote(column?.databaseName ?? property);
  }

  /** The edge entity's repository, on this repository's own manager. */
  private edges(): Repository<Record<string, GraphKey>> {
    return this.manager.getRepository<Record<string, GraphKey>>(this.edge);
  }

  /** The nodes with these keys. */
  private async findKeys(
    keys: readonly GraphKey[],
    options: GraphFindOptions<Node> = {},
  ): Promise<Node[]> {
    if (keys.length === 0) return [];

    return this.createQueryBuilder("node")
      .setFindOptions(options)
      .andWhere(`node.${this.key.propertyName} in (:...graphKeys)`, {
        graphKeys: keys,
      })
      .getMany();
  }

  /** The node `tree` starts from, with what it reaches nested beneath it. */
  private async findTree<Shape extends Node>(
    tree: GraphTreeWalk<Node, Shape>,
    options: GraphFindOptions<Node> = {},
  ): Promise<Shape> {
    const [near] = tree.step;
    const rows = await this.walk(tree.starts, tree.step)
      .setFindOptions(options)
      .getMany();
    const links = await this.edges().find({
      where: { [near]: In(rows.map((row) => this.keyOf(row))) },
    });
    const [found] = this.nest(rows, links, tree);
    if (found === undefined) {
      throw new GraphRepositoryError(
        graphRepositoryNotFoundMessage(this.metadata.name),
      );
    }

    return found;
  }

  /** The nodes no edge leaves by `step`. */
  private async findWithout(
    [near]: GraphStep,
    options: GraphFindOptions<Node> = {},
  ): Promise<Node[]> {
    return this.createQueryBuilder("node")
      .setFindOptions(options)
      .andWhere((builder) => {
        const edge = builder
          .subQuery()
          .select("1")
          .from(this.edge, "edge")
          .where(
            `edge.${this.edgeColumn(near)} = node.${this.quote(this.key.databaseName)}`,
          )
          .getQuery();

        return `not exists ${edge}`;
      })
      .getMany();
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

  /** The far keys of `links` in the direction of `step`, by near key. */
  private linksOf(
    links: readonly Record<string, GraphKey>[],
    [near, far]: GraphStep,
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

  /** Each start of `tree` with what `links` reach nested beneath it, a node under several parents once under each, a cycle ended. */
  private nest<Shape extends Node>(
    rows: readonly Node[],
    links: readonly Record<string, GraphKey>[],
    { nest, starts, step }: GraphTreeWalk<Node, Shape>,
  ): Shape[] {
    const next = this.linksOf(links, step);
    const byKey = new Map(rows.map((row) => [this.keyOf(row), row]));
    const build = (key: GraphKey, path: readonly GraphKey[]): Shape[] => {
      const row = byKey.get(key);
      if (row === undefined || path.includes(key)) return [];
      const below = next.get(key) ?? [];

      return [
        nest(
          Object.assign(this.create(), row),
          below.flatMap((found) => build(found, [...path, key])),
        ),
      ];
    };

    return starts.flatMap((start) => build(start, []));
  }

  /** `found` without the nodes the walk started from. */
  private otherThan(nodes: GraphNodes<Node>, found: readonly Node[]): Node[] {
    const own = this.keysOf(nodes);

    return found.filter((node) => !own.includes(this.keyOf(node)));
  }

  /** Quotes a dotted path the way the connection's driver does. */
  private quote(path: string): string {
    return path
      .split(".")
      .map((part) => this.manager.dataSource.driver.escape(part))
      .join(".");
  }

  /** A query of the nodes `step` reaches from `nodes`, themselves included. */
  private walk(
    nodes: GraphNodes<Node>,
    [near, far]: GraphStep,
    [alias, closureAlias]: readonly [string, string] = ["node", "closure"],
  ): SelectQueryBuilder<Node> {
    const seeds = this.keysOf(nodes);
    const builder = this.createQueryBuilder(alias);
    if (seeds.length === 0) return builder.where("1 = 0");
    const closure = this.quote(closureAlias);
    const key = this.quote(this.key.databaseName);
    const nodeTable = this.quote(this.metadata.tablePath);
    const edgeTable = this.quote(this.edges().metadata.tablePath);

    return builder
      .addCommonTableExpression(
        `select seed.${key} as node_id from ${nodeTable} as seed where seed.${key} in (:...graphSeeds) union select edge.${this.edgeColumn(far)} from ${edgeTable} as edge inner join ${closure} as step on edge.${this.edgeColumn(near)} = step.node_id`,
        closureAlias,
        { columnNames: ["node_id"], recursive: true },
      )
      .where(
        `${alias}.${this.key.propertyName} in (select node_id from ${closure})`,
      )
      .setParameter("graphSeeds", seeds);
  }

  // 🌎 Public Methods

  /** The number of nodes above `nodes`, themselves included. */
  public async countAncestors(nodes: GraphNodes<Node>): Promise<number> {
    return this.walk(nodes, this.up).getCount();
  }

  /** The number of nodes beneath `nodes`, themselves included. */
  public async countDescendants(nodes: GraphNodes<Node>): Promise<number> {
    return this.walk(nodes, this.down).getCount();
  }

  /** A query of the nodes above `nodes`, themselves included, over the recursive set `closureAlias`. */
  public createAncestorsQueryBuilder(
    alias: string,
    closureAlias: string,
    nodes: GraphNodes<Node>,
  ): SelectQueryBuilder<Node> {
    return this.walk(nodes, this.up, [alias, closureAlias]);
  }

  /** A query of the nodes beneath `nodes`, themselves included, over the recursive set `closureAlias`. */
  public createDescendantsQueryBuilder(
    alias: string,
    closureAlias: string,
    nodes: GraphNodes<Node>,
  ): SelectQueryBuilder<Node> {
    return this.walk(nodes, this.down, [alias, closureAlias]);
  }

  /** Every node above `nodes`, themselves included. */
  public async findAncestors(
    nodes: GraphNodes<Node>,
    options: GraphFindOptions<Node> = {},
  ): Promise<Node[]> {
    return this.walk(nodes, this.up).setFindOptions(options).getMany();
  }

  /** The node with its parents nested above it, through to the roots. */
  public async findAncestorsTree(
    node: GraphKey | Node,
    options?: GraphFindOptions<Node>,
  ): Promise<GraphAncestorsTree<Node>> {
    return this.findTree<GraphAncestorsTree<Node>>(
      {
        nest: (copy, parents) => Object.assign(copy, { parents }),
        starts: [this.keyOf(node)],
        step: this.up,
      },
      options,
    );
  }

  /** Every node beneath `nodes`, themselves included. */
  public async findDescendants(
    nodes: GraphNodes<Node>,
    options: GraphFindOptions<Node> = {},
  ): Promise<Node[]> {
    return this.walk(nodes, this.down).setFindOptions(options).getMany();
  }

  /** The node with its children nested beneath it, through to the leaves. */
  public async findDescendantsTree(
    node: GraphKey | Node,
    options?: GraphFindOptions<Node>,
  ): Promise<GraphDescendantsTree<Node>> {
    return this.findTree<GraphDescendantsTree<Node>>(
      {
        nest: (copy, children) => Object.assign(copy, { children }),
        starts: [this.keyOf(node)],
        step: this.down,
      },
      options,
    );
  }

  /** The nodes with no children. */
  public async findLeaves(options?: GraphFindOptions<Node>): Promise<Node[]> {
    return this.findWithout(this.down, options);
  }

  /** The nodes with no parents. */
  public async findRoots(options?: GraphFindOptions<Node>): Promise<Node[]> {
    return this.findWithout(this.up, options);
  }

  /** Every root with its children nested beneath it: one query for the nodes, one for the edges. */
  public async findTrees(
    options: GraphFindOptions<Node> = {},
  ): Promise<GraphDescendantsTree<Node>[]> {
    const [rows, links] = await Promise.all([
      this.find({ ...options }),
      this.edges().find(),
    ]);
    const parents = this.linksOf(links, this.up);
    const roots = rows
      .map((row) => this.keyOf(row))
      .filter((key) => !parents.has(key));

    return this.nest<GraphDescendantsTree<Node>>(rows, links, {
      nest: (copy, children) => Object.assign(copy, { children }),
      starts: roots,
      step: this.down,
    });
  }

  /** Every node above `nodes`, never `nodes` themselves. */
  public async getAncestors(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    return this.otherThan(nodes, await this.findAncestors(nodes, options));
  }

  /** The nodes the given ones refine into, one edge down. */
  public async getChildren(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    const children = await this.adjacent(this.keysOf(nodes), this.down);

    return this.findKeys(children, options);
  }

  /** Every node beneath `nodes`, never `nodes` themselves. */
  public async getDescendants(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    return this.otherThan(nodes, await this.findDescendants(nodes, options));
  }

  /** The nodes with no children; `findLeaves` by the other name. */
  public async getLeaves(options?: GraphFindOptions<Node>): Promise<Node[]> {
    return this.findLeaves(options);
  }

  /** The nodes the given ones refine, one edge up. */
  public async getParents(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    const parents = await this.adjacent(this.keysOf(nodes), this.up);

    return this.findKeys(parents, options);
  }

  /** The nodes with no parents; `findRoots` by the other name. */
  public async getRoots(options?: GraphFindOptions<Node>): Promise<Node[]> {
    return this.findRoots(options);
  }

  /** The other children of the given nodes' parents, never the given nodes. */
  public async getSiblings(
    nodes: GraphNodes<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<Node[]> {
    const own = this.keysOf(nodes);
    const parents = await this.adjacent(own, this.up);
    const children = await this.adjacent(parents, this.down);

    return this.findKeys(
      children.filter((child) => !own.includes(child)),
      options,
    );
  }

  /** Whether `ancestor` lies above `descendant` through any number of edges; a node is not its own ancestor. */
  public async isAncestor(
    ancestor: GraphKey | Node,
    descendant: GraphKey | Node,
  ): Promise<boolean> {
    const below = this.keyOf(descendant);
    if (this.keyOf(ancestor) === below) return false;

    return this.walk(ancestor, this.down)
      .andWhere(`node.${this.key.propertyName} = :graphDescendant`, {
        graphDescendant: below,
      })
      .getExists();
  }
}
