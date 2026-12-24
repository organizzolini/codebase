import { Injectable } from "@nestjs/common";
import { In } from "typeorm";

import { GraphRepositoryError } from "../../graph-repository.constants";

import type {
  GraphContext,
  GraphFindOptions,
  GraphKey,
  GraphNodes,
  GraphSearch,
  GraphStep,
  GraphWalk,
} from "../../graph-repository.types";
import type { ObjectLiteral, SelectQueryBuilder } from "typeorm";

/**
 * Queries the nodes a walk along a graph's edges reaches, and reads their keys.
 */
@Injectable()
export class GraphWalksService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The recursive half of a walk: the seeds, then each edge from the nodes found so far. */
  private closureSql<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    closure: string,
    [near, far]: GraphStep,
  ): string {
    const key = context.nodeKeyColumn;
    const edges = context.quote(context.edges.metadata.tablePath);

    return `select seed.${key} as node_id from ${context.nodeTable} as seed where seed.${key} in (:...graphSeeds) union select edge.${this.edgeColumn(context, far)} from ${edges} as edge inner join ${closure} as step on edge.${this.edgeColumn(context, near)} = step.node_id`;
  }

  /** The quoted database name of an edge property. */
  private edgeColumn<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    property: string,
  ): string {
    return context.quote(
      context.edges.metadata.findColumnWithPropertyName(property)
        ?.databaseName ?? property,
    );
  }

  /** Whether `nodes` is a list of nodes or keys rather than one. */
  private isNodeList<Node extends ObjectLiteral>(
    nodes: GraphNodes<Node>,
  ): nodes is readonly (GraphKey | Node)[] {
    return Array.isArray(nodes);
  }

  // 🌎 Public Methods

  /** The keys one edge from `keys`, each once. */
  public async adjacent<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    keys: readonly GraphKey[],
    [near, far]: GraphStep,
  ): Promise<GraphKey[]> {
    if (keys.length === 0) return [];
    const rows = await context.edges.find({
      select: { [far]: true },
      where: { [near]: In([...keys]) },
    });

    return [...new Set(rows.flatMap((row) => row[far] ?? []))];
  }

  /** Every node `step` reaches from `nodes`, themselves included. */
  public async find<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    nodes: GraphNodes<Node>,
    { options, step }: GraphSearch<Node>,
  ): Promise<Node[]> {
    return this.walk(context, nodes, {
      alias: "node",
      closureAlias: "closure",
      step,
    })
      .setFindOptions(options ?? {})
      .getMany();
  }

  /** Every node `step` reaches from `nodes`, never `nodes` themselves. */
  public async findOthers<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    nodes: GraphNodes<Node>,
    search: GraphSearch<Node>,
  ): Promise<Node[]> {
    const own = this.keysOf(context, nodes);
    const found = await this.find(context, nodes, search);

    return found.filter((node) => !own.includes(this.keyOf(context, node)));
  }

  /** The key of a node row or of a key. */
  public keyOf<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    node: GraphKey | Node,
  ): GraphKey {
    const value: unknown =
      typeof node === "object" ? context.key.getEntityValue(node) : node;
    if (typeof value === "number" || typeof value === "string") return value;
    throw new GraphRepositoryError(context.noKeyMessage);
  }

  /** The keys of one node, a key, or a list of either. */
  public keysOf<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    nodes: GraphNodes<Node>,
  ): GraphKey[] {
    return this.isNodeList(nodes)
      ? nodes.map((node) => this.keyOf(context, node))
      : [this.keyOf(context, nodes)];
  }

  /** The nodes with these keys. */
  public async nodesOf<Node extends ObjectLiteral>(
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

  /** A query of the nodes `step` reaches from `nodes`, themselves included. */
  public walk<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    nodes: GraphNodes<Node>,
    { alias, closureAlias, step }: GraphWalk,
  ): SelectQueryBuilder<Node> {
    const seeds = this.keysOf(context, nodes);
    const builder = context.repository.createQueryBuilder(alias);
    if (seeds.length === 0) return builder.where("1 = 0");
    const closure = context.quote(closureAlias);

    return builder
      .addCommonTableExpression(
        this.closureSql(context, closure, step),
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

  /** The nodes no edge leaves by `step`. */
  public async withoutStep<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    [near]: GraphStep,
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
            `edge.${this.edgeColumn(context, near)} = node.${context.nodeKeyColumn}`,
          )
          .getQuery();

        return `not exists ${edge}`;
      })
      .getMany();
  }
}
