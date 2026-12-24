import { Injectable } from "@nestjs/common";
import { In } from "typeorm";

import {
  GraphRepositoryError,
  graphRepositoryNotFoundMessage,
} from "../../graph-repository.constants";
import { GraphWalksService } from "../graph-walks/graph-walks.service";

import type {
  GraphContext,
  GraphDescendantsTree,
  GraphFindOptions,
  GraphKey,
  GraphNesting,
  GraphStep,
  GraphTreeSearch,
} from "../../graph-repository.types";
import type { ObjectLiteral } from "typeorm";

/**
 * Reads a graph's nodes nested into trees, from one node or from every root.
 */
@Injectable()
export class GraphTreesService {
  // 🏗 Dependency Injection

  constructor(private readonly graphWalksService: GraphWalksService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

  /** Each of `starts` with what `next` links nested beneath it, a node under several parents once under each, a cycle ended. */
  private nest<Node extends ObjectLiteral, Shape extends Node>(
    context: GraphContext<Node>,
    rows: readonly Node[],
    { nest, next, starts }: GraphNesting<Node, Shape>,
  ): Shape[] {
    const byKey = new Map(
      rows.map((row) => [this.graphWalksService.keyOf(context, row), row]),
    );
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

  // 🌎 Public Methods

  /** `node` with what `step` reaches nested beneath it. */
  public async findTree<Node extends ObjectLiteral, Shape extends Node>(
    context: GraphContext<Node>,
    node: GraphKey | Node,
    { nest, options, step }: GraphTreeSearch<Node, Shape>,
  ): Promise<Shape> {
    const rows = await this.graphWalksService.find<Node>(context, node, {
      options,
      step,
    });
    const keys = rows.map((row) => this.graphWalksService.keyOf(context, row));
    const links = await context.edges.find({ where: { [step[0]]: In(keys) } });
    const [found] = this.nest(context, rows, {
      nest,
      next: this.linksOf(links, step),
      starts: [this.graphWalksService.keyOf(context, node)],
    });
    if (found === undefined) {
      throw new GraphRepositoryError(
        graphRepositoryNotFoundMessage(context.name),
      );
    }

    return found;
  }

  /** Every root with its children nested: one query for the nodes, one for the edges. */
  public async findTrees<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
    options?: GraphFindOptions<Node>,
  ): Promise<GraphDescendantsTree<Node>[]> {
    const [rows, links] = await Promise.all([
      context.repository.find({ ...options }),
      context.edges.find(),
    ]);
    const parents = this.linksOf(links, context.up);

    return this.nest<Node, GraphDescendantsTree<Node>>(context, rows, {
      nest: (copy, children) => Object.assign(copy, { children }),
      next: this.linksOf(links, context.down),
      starts: rows
        .map((row) => this.graphWalksService.keyOf(context, row))
        .filter((key) => !parents.has(key)),
    });
  }
}
