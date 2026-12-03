import { Injectable } from "@nestjs/common";

import {
  filterClause,
  resolveGraphView,
  sortClause,
} from "../render-options/render-options-columns.utilities";
import { RENDER_BATCH_SIZE } from "../render-options/render-options.constants";
import {
  graphColumns,
  selectPages,
} from "../render-options/render-options.utilities";

import { loadTreeRows } from "./render-trees-batches.utilities";
import { treeSql, treeTable } from "./render-trees-sql.utilities";
import { RENDER_TREES_ID_ROW_SCHEMA } from "./render-trees.constants";
import {
  buildTreeGraph,
  keepRowsIn,
  limitTreeGraph,
  matchedAncestors,
  matchedSubtrees,
  orderRowsByRank,
  pageTreeRows,
} from "./render-trees.utilities";

import type { GraphModel } from "../render-mermaid/render-mermaid.types";
import type {
  GraphColumn,
  GraphOrder,
  GraphPaging,
  GraphPredicate,
  GraphSort,
  GraphTreeFields,
  GraphView,
} from "../render-options/render-options.types";
import type {
  GraphTreeOptions,
  GraphTreeRow,
  GraphTreeTable,
} from "./render-trees.types";
import type { DataSource, EntityMetadata } from "typeorm";

/**
 * Reads a `@Tree` entity's rows from a database as a graph model, whatever
 * storage the tree uses, for the render commands to draw. Rows are read in
 * batches, then filters run, then sort keys, then the root page is cut, then the
 * caps cut the tree.
 */
@Injectable()
export class RenderTreesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The rows a filter keeps: each match, with its ancestors and subtree. */
  private async keepMatchingRows(
    dataSource: DataSource,
    table: GraphTreeTable,
    {
      batchSize,
      filters,
      rows,
    }: {
      readonly batchSize: number;
      readonly filters: readonly GraphPredicate[];
      readonly rows: readonly GraphTreeRow[];
    },
  ): Promise<GraphTreeRow[]> {
    const { parameters, sql } = filterClause(filters);
    const matches = await selectPages(dataSource, {
      batchSize,
      body: `SELECT t.${table.id}::text AS "id" FROM ${table.from} t WHERE ${sql} ORDER BY t.${table.id}`,
      parameters,
      schema: RENDER_TREES_ID_ROW_SCHEMA,
    });
    const matched = new Set(matches.map(({ id }) => id));
    const kept = new Set([
      ...matchedAncestors(rows, matched),
      ...matchedSubtrees(rows, matched),
    ]);
    return keepRowsIn(rows, kept);
  }

  /**
   * Reads `metadata`'s tree as a graph model: filtered, sorted, then cut to `paging`.
   * @throws Error when it is not a tree.
   */
  private async loadTreeGraph(
    dataSource: DataSource,
    metadata: EntityMetadata,
    {
      batchSize,
      fields,
      paging,
      view,
    }: {
      readonly batchSize: number;
      readonly fields?: GraphTreeFields | undefined;
      readonly paging: GraphPaging | undefined;
      readonly view: GraphView;
    },
  ): Promise<GraphModel> {
    const table = treeTable(dataSource, metadata, fields);
    const sql = treeSql(dataSource, table);
    const rows = await loadTreeRows(dataSource, table, { batchSize, sql });
    const filtered =
      view.filters.length > 0
        ? await this.keepMatchingRows(dataSource, table, {
            batchSize,
            filters: view.filters,
            rows,
          })
        : rows;
    const shaped =
      view.sorts.length > 0
        ? await this.orderByRank(dataSource, table, {
            batchSize,
            rows: filtered,
            sorts: view.sorts,
          })
        : filtered;
    const paged: {
      readonly rows: readonly GraphTreeRow[];
      readonly warning?: string;
    } = paging === undefined ? { rows: shaped } : pageTreeRows(shaped, paging);

    const graph = buildTreeGraph(paged.rows);
    if (paged.warning === undefined) return graph;
    return { ...graph, warnings: [...graph.warnings, paged.warning] };
  }

  /** The rows in the order the database ranks them by `sorts`, ties by key. */
  private async orderByRank(
    dataSource: DataSource,
    table: GraphTreeTable,
    {
      batchSize,
      rows,
      sorts,
    }: {
      readonly batchSize: number;
      readonly rows: readonly GraphTreeRow[];
      readonly sorts: readonly GraphOrder[];
    },
  ): Promise<GraphTreeRow[]> {
    const ranked = await selectPages(dataSource, {
      batchSize,
      body: `SELECT t.${table.id}::text AS "id" FROM ${table.from} t ORDER BY ${sortClause(sorts)}, t.${table.id}`,
      parameters: [],
      schema: RENDER_TREES_ID_ROW_SCHEMA,
    });
    return orderRowsByRank(
      rows,
      ranked.map(({ id }) => id),
    );
  }

  /**
   * The sorts given, else the rank field then the name.
   */
  private sortsOf(
    columns: readonly GraphColumn[],
    options: GraphTreeOptions,
  ): readonly GraphSort[] {
    if (options.sorts.length > 0 || options.fields === undefined) {
      return options.sorts;
    }
    const rank = options.fields.rank;
    if (!columns.some(({ name }) => name === rank)) return options.sorts;

    const keys = columns.some(({ name }) => name === "name")
      ? [rank, "name"]
      : [rank];
    return keys.map((column) => ({
      column,
      direction: "asc",
      expression: column,
    }));
  }

  // 🌎 Public Methods

  /**
   * Reads the tree `metadata` describes, filtered, sorted, then capped.
   * @throws RenderOptionsError when a filter or sort names no column, or
   * compares unfit values.
   */
  async load(
    dataSource: DataSource,
    metadata: EntityMetadata,
    options: GraphTreeOptions,
  ): Promise<GraphModel> {
    const columns = graphColumns(dataSource, metadata);
    const view = resolveGraphView(
      columns,
      options.filters,
      this.sortsOf(columns, options),
    );
    const graph = await this.loadTreeGraph(dataSource, metadata, {
      batchSize: options.batchSize ?? RENDER_BATCH_SIZE,
      fields: options.fields,
      paging: options.paging,
      view,
    });
    return limitTreeGraph(graph, options);
  }
}
