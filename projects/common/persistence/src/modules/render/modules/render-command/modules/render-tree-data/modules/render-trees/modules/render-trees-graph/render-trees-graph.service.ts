import { Injectable } from "@nestjs/common";

import { RenderMermaidService } from "../../../../../../../render-mermaid/render-mermaid.service";
import { renderTreesPageMessage } from "../../render-trees.constants";

import type {
  GraphEdge,
  GraphModel,
  GraphNode,
  GraphTreeTruncation,
} from "../../../../../../../render-mermaid/render-mermaid.types";
import type { GraphPaging } from "../../../../../../../render-options/render-options.types";
import type {
  GraphTreeLimits,
  GraphTreeRow,
  GraphTreeWalk,
} from "../../render-trees.types";

/**
 * Builds, filters, caps, and pages the graph a tree's rows describe.
 */
@Injectable()
export class RenderTreesGraphService {
  // 🏗 Dependency Injection

  constructor(private readonly renderMermaid: RenderMermaidService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The ids a cap removes: those reachable from a root that its walk does not
   * show. Also returns the truncations the walk made.
   */
  private capTree(
    graph: GraphModel,
    limits: GraphTreeLimits,
  ): {
    readonly removed: ReadonlySet<string>;
    readonly truncations: readonly GraphTreeTruncation[];
  } {
    const children = this.childrenByParent(graph.edges);
    const roots = graph.nodes
      .filter(({ marker }) => marker === "root")
      .map(({ id }) => id);
    const reached = this.walkTree(roots, children, {}).shown;
    const { shown, truncations } = this.walkTree(roots, children, limits);
    const removed = new Set([...reached].filter((id) => !shown.has(id)));
    return { removed, truncations };
  }

  /** Each node's children, by its id, in the order its edges name them. */
  private childrenByParent(
    edges: readonly GraphEdge[],
  ): ReadonlyMap<string, readonly string[]> {
    const children = new Map<string, string[]>();
    for (const { source, target } of edges) {
      const targets = children.get(source);
      if (targets === undefined) children.set(source, [target]);
      else targets.push(target);
    }
    return children;
  }

  /**
   * The children a node shows at `depth`: none past `truncateDepth`, else its
   * first `truncateBreadth`.
   */
  private childrenToShow(
    node: { readonly depth: number; readonly id: string },
    childIds: readonly string[],
    limits: GraphTreeLimits,
  ): {
    readonly shown: readonly string[];
    readonly truncation?: GraphTreeTruncation;
  } {
    if (childIds.length === 0) return { shown: [] };

    const parent = node.id;
    const { truncateBreadth, truncateDepth } = limits;
    if (truncateDepth !== undefined && node.depth >= truncateDepth) {
      return {
        shown: [],
        truncation: {
          hidden: childIds.length,
          limit: "--truncate-depth",
          maximum: truncateDepth,
          parent,
        },
      };
    }
    if (truncateBreadth === undefined || childIds.length <= truncateBreadth) {
      return { shown: childIds };
    }
    return {
      shown: childIds.slice(0, truncateBreadth),
      truncation: {
        hidden: childIds.length - truncateBreadth,
        limit: "--truncate-breadth",
        maximum: truncateBreadth,
        parent,
      },
    };
  }

  /** Every parent of a row: its own, then the others of a graph's node. */
  private parentIdsOf({
    otherParentIds = [],
    parentId,
  }: GraphTreeRow): string[] {
    return parentId === undefined ? [] : [parentId, ...otherParentIds];
  }

  /**
   * The ids of each root and its descendants, found through parent ids.
   * A cycle ends its walk.
   */
  private subtreeIds(
    rows: readonly GraphTreeRow[],
    roots: readonly string[],
  ): Set<string> {
    const ids = new Set(rows.map(({ id }) => id));
    const edges = rows.flatMap((row) =>
      this.parentIdsOf(row)
        .filter((parentId) => ids.has(parentId))
        .map((parentId) => ({ source: parentId, target: row.id })),
    );
    const children = this.childrenByParent(edges);

    const kept = new Set<string>();
    const pending = [...roots];
    for (let id = pending.pop(); id !== undefined; id = pending.pop()) {
      if (!kept.has(id)) {
        kept.add(id);
        for (const child of children.get(id) ?? []) pending.push(child);
      }
    }
    return kept;
  }

  /**
   * Walks down from `roots` under `limits`, showing each root and every child
   * the limits keep, and recording each node whose children they hid.
   */
  private walkTree(
    roots: readonly string[],
    children: ReadonlyMap<string, readonly string[]>,
    limits: GraphTreeLimits,
  ): GraphTreeWalk {
    const shown = new Set(roots);
    const truncations: GraphTreeTruncation[] = [];
    const pending: { depth: number; id: string }[] = [];
    for (const id of roots.toReversed()) pending.push({ depth: 1, id });

    for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
      const { shown: shownChildren, truncation } = this.childrenToShow(
        next,
        children.get(next.id) ?? [],
        limits,
      );
      if (truncation !== undefined) truncations.push(truncation);
      for (const id of shownChildren) shown.add(id);
      for (const id of shownChildren.toReversed()) {
        pending.push({ depth: next.depth + 1, id });
      }
    }

    return { shown, truncations };
  }

  // 🌎 Public Methods

  /**
   * Builds the directed graph a tree's rows describe. A row whose parent no row
   * has is drawn as a root and warned about.
   */
  buildTreeGraph(rows: readonly GraphTreeRow[]): GraphModel {
    const ids = new Set(rows.map(({ id }) => id));
    const warnings: string[] = [];

    const nodes: GraphNode[] = rows.map(
      ({ icon, id, label, note, parentId }) => {
        const detail = {
          ...(icon === undefined ? {} : { icon }),
          ...(note === undefined ? {} : { note }),
        };
        if (parentId !== undefined && ids.has(parentId)) {
          return { id, label, ...detail };
        }
        if (parentId !== undefined) {
          warnings.push(
            `Node ${id} names parent ${parentId}, which no row has; drawn as a root`,
          );
        }
        return { id, label, ...detail, marker: "root" };
      },
    );

    const edges: GraphEdge[] = rows.flatMap((row) =>
      this.parentIdsOf(row)
        .filter((parentId) => ids.has(parentId))
        .map((parentId) => ({ source: parentId, target: row.id })),
    );

    return { directed: true, edges, nodes, warnings };
  }

  /** The rows whose ids `ids` holds, in their given order. */
  keepRowsIn(
    rows: readonly GraphTreeRow[],
    ids: ReadonlySet<string>,
  ): GraphTreeRow[] {
    const drawn: GraphTreeRow[] = [];
    for (const row of rows) {
      if (ids.has(row.id)) drawn.push(row);
    }
    return drawn;
  }

  /**
   * Caps a tree graph at `limits`: depth hides a node's children, breadth keeps
   * the first in row order. Roots are never breadth-capped.
   */
  limitTreeGraph(graph: GraphModel, limits: GraphTreeLimits): GraphModel {
    if (
      limits.truncateDepth === undefined &&
      limits.truncateBreadth === undefined
    ) {
      return graph;
    }

    const { removed, truncations } = this.capTree(graph, limits);
    const drawn = this.renderMermaid.truncationParts(
      truncations,
      new Set(graph.nodes.map(({ id }) => id)),
    );

    return {
      directed: graph.directed,
      edges: [
        ...graph.edges.filter(
          ({ source, target }) => !removed.has(source) && !removed.has(target),
        ),
        ...drawn.edges,
      ],
      nodes: [
        ...graph.nodes.filter(({ id }) => !removed.has(id)),
        ...drawn.nodes,
      ],
      warnings: [...graph.warnings, ...drawn.warnings],
    };
  }

  /**
   * The ids of each match and its ancestors, so matches show their place. Walks
   * stop at unknown parents and cycles.
   */
  matchedAncestors(
    rows: readonly GraphTreeRow[],
    matches: ReadonlySet<string>,
  ): Set<string> {
    const parents = new Map<string, string[]>();
    for (const row of rows) parents.set(row.id, this.parentIdsOf(row));

    const kept = new Set<string>();
    const pending = [...matches];
    for (let id = pending.pop(); id !== undefined; id = pending.pop()) {
      if (parents.has(id) && !kept.has(id)) {
        kept.add(id);
        pending.push(...(parents.get(id) ?? []));
      }
    }
    return kept;
  }

  /**
   * The ids of each match and its descendants, so matches draw their whole
   * subtree. Each row joins once, so a cycle ends its walk.
   */
  matchedSubtrees(
    rows: readonly GraphTreeRow[],
    matches: ReadonlySet<string>,
  ): Set<string> {
    const children = new Map<string, string[]>();
    for (const row of rows) {
      for (const parentId of this.parentIdsOf(row)) {
        const ids = children.get(parentId);
        if (ids === undefined) children.set(parentId, [row.id]);
        else ids.push(row.id);
      }
    }

    const subtree = new Set(matches);
    const pending = [...matches];
    for (let id = pending.pop(); id !== undefined; id = pending.pop()) {
      for (const child of children.get(id) ?? []) {
        if (!subtree.has(child)) {
          subtree.add(child);
          pending.push(child);
        }
      }
    }
    return subtree;
  }

  /**
   * The rows in `rank` order, where `rank` lists row ids in sort order; omitted
   * rows sort last.
   */
  orderRowsByRank(
    rows: readonly GraphTreeRow[],
    rank: readonly string[],
  ): GraphTreeRow[] {
    const unplaced = new Map<string, GraphTreeRow>();
    for (const row of rows) unplaced.set(row.id, row);

    const ordered: GraphTreeRow[] = [];
    for (const id of rank) {
      const row = unplaced.get(id);
      if (row !== undefined) {
        ordered.push(row);
        unplaced.delete(id);
      }
    }
    for (const row of rows) {
      if (unplaced.has(row.id)) ordered.push(row);
    }
    return ordered;
  }

  /**
   * Keeps the roots `paging` selects, with their descendants.
   * A page past the last root keeps none and warns.
   */
  pageTreeRows(
    rows: readonly GraphTreeRow[],
    paging: GraphPaging,
  ): { readonly rows: GraphTreeRow[]; readonly warning?: string } {
    const ids = new Set(rows.map(({ id }) => id));
    const roots = rows
      .filter(({ parentId }) => parentId === undefined || !ids.has(parentId))
      .map(({ id }) => id);

    const start = (paging.page - 1) * paging.limit;
    if (start >= roots.length) {
      return {
        rows: [],
        warning: renderTreesPageMessage(paging, roots.length),
      };
    }

    const selected = roots.slice(start, start + paging.limit);
    return { rows: this.keepRowsIn(rows, this.subtreeIds(rows, selected)) };
  }

  /**
   * `value`, which a tree's metadata must have for its storage to be read.
   * @throws Error with `message` when `value` is missing.
   */
  requireTreeMetadata<Value>(value: undefined | Value, message: string): Value {
    if (value === undefined) throw new Error(message);
    return value;
  }
}
