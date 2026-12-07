import { Injectable } from "@nestjs/common";

import { RenderEntitiesEdgeError } from "../render-entities/render-entities.constants";
import { RenderMermaidService } from "../render-mermaid/render-mermaid.service";
import { RenderOptionsColumnsService } from "../render-options/modules/render-options-columns/render-options-columns.service";
import { RenderOptionsSqlService } from "../render-options/modules/render-options-sql/render-options-sql.service";
import { RENDER_BATCH_SIZE } from "../render-options/render-options.constants";

import { RenderEdgesLinksService } from "./modules/render-edges-links/render-edges-links.service";
import {
  RENDER_EDGES_ROW_SCHEMA,
  renderEdgesColumnMessage,
  renderEdgesIgnoredMessage,
  renderEdgesPageMessage,
} from "./render-edges.constants";

import type { GraphEdgeMetadata } from "../render-entities/render-entities.types";
import type {
  GraphEdge,
  GraphModel,
} from "../render-mermaid/render-mermaid.types";
import type {
  GraphLimits,
  GraphPaging,
  GraphView,
} from "../render-options/render-options.types";
import type {
  GraphEdgesEdge,
  GraphEdgesOptions,
  GraphEdgesTable,
  GraphEdgesWalk,
  GraphLinks,
} from "./render-edges.types";
import type { DataSource, EntityMetadata } from "typeorm";
import type { z } from "zod";

/**
 * Reads a `@DirectedAcyclicGraph` or `@Graph` entity's edges from a database as a graph model,
 * for the render commands to draw. Edges are read in batches, filtered and sorted by
 * their own columns, then the root page is cut, then the caps cut the graph.
 */
@Injectable()
export class RenderEdgesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly columns: RenderOptionsColumnsService,
    private readonly links: RenderEdgesLinksService,
    private readonly renderMermaid: RenderMermaidService,
    private readonly sql: RenderOptionsSqlService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The columns an edge is read by; a weight that is not finite reads as NULL. */
  private edgeColumnsSql(table: GraphEdgesTable): string {
    const label =
      table.label === undefined ? "NULL::text" : `t.${table.label}::text`;
    const weight =
      table.weight === undefined
        ? "NULL::float8"
        : `CASE WHEN (t.${table.weight}::float8 - t.${table.weight}::float8) = 0 THEN t.${table.weight}::float8 END`;
    return `t.${table.source}::text AS "source", t.${table.target}::text AS "target", ${label} AS "label", ${weight} AS "weight"`;
  }

  /** The query body for the edges `view` keeps, ordered by its sorts, then source, target, and primary key. */
  private edgeReadSql(
    table: GraphEdgesTable,
    view: GraphView,
  ): { readonly body: string; readonly parameters: string[] } {
    const { parameters, sql } = this.sql.filterClause(view.filters);
    const where = sql === "" ? "" : ` WHERE ${sql}`;
    const orders = [
      ...(view.sorts.length > 0 ? [this.sql.sortClause(view.sorts)] : []),
      ...[table.source, table.target, ...table.keys].map((name) => `t.${name}`),
    ];
    return {
      body: `SELECT ${this.edgeColumnsSql(table)} FROM ${table.table} t${where} ORDER BY ${orders.join(", ")}`,
      parameters,
    };
  }

  /**
   * The edge table `metadata` describes, each declared column resolved and escaped.
   * @throws RenderEntitiesEdgeError when a declared property is no column.
   */
  private edgeTable(
    dataSource: DataSource,
    metadata: EntityMetadata,
    edge: GraphEdgeMetadata,
  ): GraphEdgesTable {
    const columnOf = (decorator: string, property: string): string => {
      const column = metadata.columns.find(
        ({ propertyName }) => propertyName === property,
      );
      if (column === undefined) {
        throw new RenderEntitiesEdgeError(
          renderEdgesColumnMessage({
            columns: metadata.columns.map(({ propertyName }) => propertyName),
            decorator,
            entity: metadata.name,
            property,
          }),
        );
      }
      return this.sql.escapeName(dataSource, column.databaseName);
    };

    const schema =
      metadata.schema === undefined
        ? ""
        : `${this.sql.escapeName(dataSource, metadata.schema)}.`;
    const { labelColumn, weightColumn } = edge;
    return {
      keys: metadata.primaryColumns.map(({ databaseName }) =>
        this.sql.escapeName(dataSource, databaseName),
      ),
      ...(labelColumn === undefined
        ? {}
        : { label: columnOf("GraphLabel", labelColumn) }),
      source: columnOf("GraphSource", edge.sourceColumn),
      table: `${schema}${this.sql.escapeName(dataSource, metadata.tableName)}`,
      target: columnOf("GraphTarget", edge.targetColumn),
      ...(weightColumn === undefined
        ? {}
        : { weight: columnOf("GraphWeight", weightColumn) }),
    };
  }

  /** Whether a cap leaves `edge` drawn: removed ends drop it, and reachable ends keep it only if the walk drew it. */
  private keepEdge(
    { source, target }: GraphEdge,
    {
      kept,
      links,
      reachable,
      removed,
    }: {
      readonly kept: ReadonlySet<string>;
      readonly links: GraphLinks;
      readonly reachable: ReadonlySet<string>;
      readonly removed: ReadonlySet<string>;
    },
  ): boolean {
    if (removed.has(source) || removed.has(target)) return false;
    if (!reachable.has(source) || !reachable.has(target)) return true;
    return (
      source === target ||
      kept.has(this.links.edgeKey(links.directed, source, target))
    );
  }

  /** Reads the edges `view` keeps, batch by batch, as a graph. NULL endpoints are warned about and not drawn. */
  private async loadEdgesGraph(
    dataSource: DataSource,
    metadata: EntityMetadata,
    {
      batchSize,
      edge,
      view,
    }: {
      readonly batchSize: number;
      readonly edge: GraphEdgeMetadata;
      readonly view: GraphView;
    },
  ): Promise<GraphModel> {
    const { body, parameters } = this.edgeReadSql(
      this.edgeTable(dataSource, metadata, edge),
      view,
    );
    const rows = await this.sql.selectPages(dataSource, {
      batchSize,
      body,
      parameters,
      schema: RENDER_EDGES_ROW_SCHEMA,
    });

    const edges = rows.flatMap((row) => this.rowEdge(row));
    const graph = this.links.buildEdgeGraph(edges, edge);
    const ignored = rows.length - edges.length;
    if (ignored === 0) return graph;
    return {
      ...graph,
      warnings: [renderEdgesIgnoredMessage(ignored), ...graph.warnings],
    };
  }

  /** The children a walk from `parent` may draw: an undirected node's discovery parent is none of them. */
  private openChildren(
    walk: GraphEdgesWalk,
    links: GraphLinks,
    parent: string,
  ): string[] {
    const source = links.directed ? undefined : walk.via.get(parent);
    const open: string[] = [];
    for (const child of links.children.get(parent) ?? []) {
      if (child !== source) open.push(child);
    }
    return open;
  }

  /** The ids of the nodes marked as roots, in node order. */
  private rootIds(graph: GraphModel): string[] {
    return graph.nodes
      .filter(({ marker }) => marker === "root")
      .map(({ id }) => id);
  }

  /** The edge a row holds, or none when an endpoint is NULL; a NULL label or weight is left off. */
  private rowEdge({
    label,
    source,
    target,
    weight,
  }: z.infer<typeof RENDER_EDGES_ROW_SCHEMA>): GraphEdgesEdge[] {
    if (source === null || target === null) return [];
    return [
      {
        ...(label === null ? {} : { label }),
        source,
        target,
        ...(weight === null ? {} : { weight }),
      },
    ];
  }

  /** Walks down from `roots` a level at a time, drawing the edges `limits` keep and recording each node whose children they hid. */
  private walkEdges(
    roots: readonly string[],
    links: GraphLinks,
    { truncateBreadth = Infinity, truncateDepth = Infinity }: GraphLimits,
  ): GraphEdgesWalk {
    const walk: GraphEdgesWalk = {
      kept: new Set(),
      shown: new Set(roots),
      truncations: [],
      via: new Map(),
    };

    let level = [...roots];
    for (let depth = 1; level.length > 0; depth += 1) {
      level = level.flatMap((parent) =>
        this.walkParent(
          walk,
          { links, parent },
          {
            atDepthLimit: depth >= truncateDepth,
            truncateBreadth,
            truncateDepth,
          },
        ),
      );
    }
    return walk;
  }

  /**
   * Draws a parent's edges to its children under the caps, recording what they
   * hid, and returns the children it showed for the first time.
   */
  private walkParent(
    walk: GraphEdgesWalk,
    { links, parent }: { readonly links: GraphLinks; readonly parent: string },
    cap: {
      readonly atDepthLimit: boolean;
      readonly truncateBreadth: number;
      readonly truncateDepth: number;
    },
  ): string[] {
    const all = this.openChildren(walk, links, parent);
    const drawn = cap.atDepthLimit ? all : all.slice(0, cap.truncateBreadth);
    const fresh: string[] = [];
    let hidden = all.length - drawn.length;
    for (const child of drawn) {
      if (walk.shown.has(child)) {
        walk.kept.add(this.links.edgeKey(links.directed, parent, child));
      } else if (cap.atDepthLimit) {
        hidden += 1;
      } else {
        walk.shown.add(child);
        walk.via.set(child, parent);
        walk.kept.add(this.links.edgeKey(links.directed, parent, child));
        fresh.push(child);
      }
    }

    if (hidden > 0) {
      walk.truncations.push({
        hidden,
        limit: cap.atDepthLimit ? "--truncate-depth" : "--truncate-breadth",
        maximum: cap.atDepthLimit ? cap.truncateDepth : cap.truncateBreadth,
        parent,
      });
    }
    return fresh;
  }

  /** The graph without nodes the walk hid, with the truncation nodes it made drawn in their place. */
  private withoutHidden(
    graph: GraphModel,
    {
      links,
      reachable,
      walk: { kept, shown, truncations },
    }: {
      readonly links: GraphLinks;
      readonly reachable: ReadonlySet<string>;
      readonly walk: GraphEdgesWalk;
    },
  ): GraphModel {
    const removed = new Set([...reachable].filter((id) => !shown.has(id)));
    const drawn = this.renderMermaid.truncationParts(
      truncations,
      new Set(graph.nodes.map(({ id }) => id)),
    );

    return {
      directed: graph.directed,
      edges: [
        ...graph.edges.filter((edge) =>
          this.keepEdge(edge, { kept, links, reachable, removed }),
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

  // 🌎 Public Methods

  /**
   * Caps depth and breadth, depth being a node's shortest distance from a root;
   * hidden children become '… K more' nodes with warnings.
   */
  public limitEdgesGraph(graph: GraphModel, limits: GraphLimits): GraphModel {
    if (
      limits.truncateDepth === undefined &&
      limits.truncateBreadth === undefined
    ) {
      return graph;
    }

    const links = this.links.graphLinks(graph);
    const roots = this.rootIds(graph);
    return this.withoutHidden(graph, {
      links,
      reachable: this.links.reachableFrom(roots, links),
      walk: this.walkEdges(roots, links, limits),
    });
  }

  /** Reads a `@DirectedAcyclicGraph` entity's edges as a graph, filtered, sorted, paged, then capped. */
  async load(
    dataSource: DataSource,
    metadata: EntityMetadata,
    options: GraphEdgesOptions,
  ): Promise<GraphModel> {
    const view = this.columns.resolveGraphView(
      this.columns.graphColumns(dataSource, metadata),
      options.filters,
      options.sorts,
    );
    const graph = await this.loadEdgesGraph(dataSource, metadata, {
      batchSize: options.batchSize ?? RENDER_BATCH_SIZE,
      edge: options.edge,
      view,
    });
    return this.limitEdgesGraph(
      options.paging === undefined
        ? graph
        : this.pageEdgesGraph(graph, options.paging),
      options,
    );
  }

  /**
   * Keeps the roots `paging` selects, in node order, with every node reachable
   * from them. A page past the last root keeps nothing and warns.
   */
  public pageEdgesGraph(graph: GraphModel, paging: GraphPaging): GraphModel {
    const roots = this.rootIds(graph);
    const start = (paging.page - 1) * paging.limit;
    if (start >= roots.length) {
      return {
        directed: graph.directed,
        edges: [],
        nodes: [],
        warnings: [
          ...graph.warnings,
          renderEdgesPageMessage(paging, roots.length),
        ],
      };
    }

    const kept = this.links.reachableFrom(
      roots.slice(start, start + paging.limit),
      this.links.graphLinks(graph),
    );
    return {
      directed: graph.directed,
      edges: graph.edges.filter(
        ({ source, target }) => kept.has(source) && kept.has(target),
      ),
      nodes: graph.nodes.filter(({ id }) => kept.has(id)),
      warnings: graph.warnings,
    };
  }
}
