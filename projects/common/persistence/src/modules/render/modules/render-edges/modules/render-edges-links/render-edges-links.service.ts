import { Injectable } from "@nestjs/common";

import { renderEdgesCycleMessage } from "../../render-edges.constants";
import { RenderEdgesCyclesService } from "../render-edges-cycles/render-edges-cycles.service";

import type { GraphEdgeMetadata } from "../../../render-entities/render-entities.types";
import type {
  GraphEdge,
  GraphModel,
  GraphNode,
} from "../../../render-mermaid/render-mermaid.types";
import type { GraphEdgesEdge, GraphLinks } from "../../render-edges.types";

/**
 * Builds the graph model of an edge table's rows, and the links and
 * reachability read from it.
 */
@Injectable()
export class RenderEdgesLinksService {
  // 🏗 Dependency Injection

  constructor(private readonly cycles: RenderEdgesCyclesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** An undirected link's first row in sort order; a row naming the same link from its other end is dropped. */
  private distinctLinks(rows: readonly GraphEdgesEdge[]): GraphEdgesEdge[] {
    const seen = new Set<string>();
    return rows.filter(({ source, target }) => {
      const key = this.edgeKey(false, source, target);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  /** The model's edge for `edge`, carrying its label and weight when it has them. */
  private modelEdge({
    label,
    source,
    target,
    weight,
  }: GraphEdgesEdge): GraphEdge {
    return {
      ...(label === undefined ? {} : { label }),
      source,
      target,
      ...(weight === undefined ? {} : { weight }),
    };
  }

  /**
   * A walk's start ids: a directed graph's unpointed-at nodes, then, for a
   * `@Graph`, each smallest unreached node in turn.
   */
  private startIds(
    ids: readonly string[],
    edges: readonly GraphEdgesEdge[],
    { directed, kind }: Pick<GraphEdgeMetadata, "directed" | "kind">,
  ): string[] {
    const pointedAt = new Set(
      edges
        .filter(({ source, target }) => source !== target)
        .map(({ target }) => target),
    );
    const starts = directed ? ids.filter((id) => !pointedAt.has(id)) : [];
    if (kind === "directed-acyclic-graph") return starts;

    const links = this.linksOf(edges, directed);
    const reached = this.reachableFrom(starts, links);
    for (const id of ids.toSorted()) {
      if (reached.has(id)) continue;
      starts.push(id);
      for (const other of this.reachableFrom([id], links)) reached.add(other);
    }
    return starts;
  }

  // 🌎 Public Methods

  /**
   * Builds nodes in first-seen order; a directed graph's roots are unpointed-at
   * nodes, a `@Graph` then roots unreached ones, and a `@DirectedAcyclicGraph` warns per cycle.
   */
  buildEdgeGraph(
    rows: readonly GraphEdgesEdge[],
    { directed, kind }: Pick<GraphEdgeMetadata, "directed" | "kind">,
  ): GraphModel {
    const edges = directed ? rows : this.distinctLinks(rows);
    const ids = [
      ...new Set(edges.flatMap(({ source, target }) => [source, target])),
    ];
    const starts = new Set(this.startIds(ids, edges, { directed, kind }));
    return {
      directed,
      edges: edges.map((item) => this.modelEdge(item)),
      nodes: ids.map((id): GraphNode =>
        starts.has(id) ? { id, label: id, marker: "root" } : { id, label: id },
      ),
      warnings:
        kind === "directed-acyclic-graph"
          ? this.cycles
              .findEdgesCycles(edges)
              .map((cycle) => renderEdgesCycleMessage(cycle))
          : [],
    };
  }

  /** The children `node` links to, in edge order; none when it links to nothing. */
  childrenOf({ children }: GraphLinks, node: string): readonly string[] {
    return children.get(node) ?? [];
  }

  /** A key naming an edge: undirected, it is the same from either end. */
  edgeKey(directed: boolean, source: string, target: string): string {
    return JSON.stringify(
      directed ? [source, target] : [source, target].toSorted(),
    );
  }

  /** The links of a graph model, which its edges and direction give. */
  graphLinks(graph: GraphModel): GraphLinks {
    return this.linksOf(graph.edges, graph.directed);
  }

  /**
   * The links `edges` make: each node's distinct children in edge order, a
   * self-loop being no child, and an undirected edge linking both ways.
   */
  linksOf(
    edges: readonly Pick<GraphEdge, "source" | "target">[],
    directed: boolean,
  ): GraphLinks {
    const children = new Map<string, Set<string>>();
    const link = (source: string, target: string): void => {
      children.set(
        source,
        (children.get(source) ?? new Set<string>()).add(target),
      );
    };
    for (const { source, target } of edges) {
      if (source === target) continue;
      link(source, target);
      if (!directed) link(target, source);
    }
    return {
      children: new Map<string, readonly string[]>(
        [...children].map(([id, targets]) => [id, [...targets]]),
      ),
      directed,
    };
  }

  /** Every id reachable from `roots` along `links`, the roots included. */
  reachableFrom(roots: readonly string[], links: GraphLinks): Set<string> {
    const reached = new Set<string>();
    const pending = [...roots];
    for (let id = pending.pop(); id !== undefined; id = pending.pop()) {
      if (!reached.has(id)) {
        reached.add(id);
        for (const child of this.childrenOf(links, id)) pending.push(child);
      }
    }
    return reached;
  }
}
