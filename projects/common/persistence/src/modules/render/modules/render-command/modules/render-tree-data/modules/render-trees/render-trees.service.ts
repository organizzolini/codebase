import { Injectable } from "@nestjs/common";

import {
  generatedEdgeOf,
  isGraphEntity,
} from "../../../../../render-entities/modules/render-entities-generated/render-entities-generated.utilities";
import { RenderOptionsColumnsService } from "../../../../../render-options/modules/render-options-columns/render-options-columns.service";
import { RenderOptionsSqlService } from "../../../../../render-options/modules/render-options-sql/render-options-sql.service";
import { RENDER_BATCH_SIZE } from "../../../../../render-options/render-options.constants";

import { RenderTreesBatchesService } from "./modules/render-trees-batches/render-trees-batches.service";
import { RenderTreesGraphService } from "./modules/render-trees-graph/render-trees-graph.service";
import {
  RENDER_TREES_ID_ROW_SCHEMA,
  RENDER_TREES_PATH_PARENT_PATTERN,
} from "./render-trees.constants";

import type { GraphModel } from "../../../../../render-mermaid/render-mermaid.types";
import type {
  GraphColumn,
  GraphOrder,
  GraphPaging,
  GraphPredicate,
  GraphSort,
  GraphTreeFields,
  GraphView,
} from "../../../../../render-options/render-options.types";
import type {
  GraphTreeEdge,
  GraphTreeOptions,
  GraphTreeRow,
  GraphTreeSql,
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

  constructor(
    private readonly batches: RenderTreesBatchesService,
    private readonly columns: RenderOptionsColumnsService,
    private readonly graph: RenderTreesGraphService,
    private readonly sql: RenderOptionsSqlService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The SQL giving a row's first parent id of a graph as text: the lowest, so the choice is stable. */
  private firstParentSql(table: GraphTreeTable, edge: GraphTreeEdge): string {
    return `SELECT min(f.${edge.source}::text) FROM ${edge.from} f WHERE f.${edge.target} = t.${table.id}`;
  }

  /**
   * The generated edge table of an entity whose `@Graph` edges join its own rows,
   * with SQL names escaped; none for any other entity.
   */
  private graphTreeEdge(
    dataSource: DataSource,
    metadata: EntityMetadata,
  ): GraphTreeEdge | undefined {
    const { target } = metadata;
    const generated = isGraphEntity(target)
      ? generatedEdgeOf(target)
      : undefined;
    if (generated === undefined || generated.nodes !== generated.graph) {
      return undefined;
    }

    const edgeMetadata = dataSource.getMetadata(generated.edge);
    const column = (relation: "source" | "target"): string =>
      this.sql.escapeName(
        dataSource,
        this.graph.requireTreeMetadata(
          edgeMetadata.findRelationWithPropertyPath(relation)?.joinColumns[0],
          `${edgeMetadata.name} has no ${relation} relation`,
        ).databaseName,
      );
    const schema =
      edgeMetadata.schema === undefined
        ? ""
        : `${this.sql.escapeName(dataSource, edgeMetadata.schema)}.`;

    return {
      from: `${schema}${this.sql.escapeName(dataSource, edgeMetadata.tableName)}`,
      source: column("source"),
      target: column("target"),
    };
  }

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
    const { parameters, sql } = this.sql.filterClause(filters);
    const matches = await this.sql.selectPages(dataSource, {
      batchSize,
      body: `SELECT t.${table.id}::text AS "id" FROM ${table.from} t WHERE ${sql} ORDER BY t.${table.id}`,
      parameters,
      schema: RENDER_TREES_ID_ROW_SCHEMA,
    });
    const matched = new Set(matches.map(({ id }) => id));
    const kept = new Set([
      ...this.graph.matchedAncestors(rows, matched),
      ...this.graph.matchedSubtrees(rows, matched),
    ]);
    return this.graph.keepRowsIn(rows, kept);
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
    const table = this.treeTable(dataSource, metadata, fields);
    const sql = this.treeSql(dataSource, table);
    const rows = await this.batches.loadTreeRows(dataSource, table, {
      batchSize,
      sql,
    });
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
    } =
      paging === undefined
        ? { rows: shaped }
        : this.graph.pageTreeRows(shaped, paging);

    const graph = this.graph.buildTreeGraph(paged.rows);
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
    const ranked = await this.sql.selectPages(dataSource, {
      batchSize,
      body: `SELECT t.${table.id}::text AS "id" FROM ${table.from} t ORDER BY ${this.sql.sortClause(sorts)}, t.${table.id}`,
      parameters: [],
      schema: RENDER_TREES_ID_ROW_SCHEMA,
    });
    return this.graph.orderRowsByRank(
      rows,
      ranked.map(({ id }) => id),
    );
  }

  /** The SQL giving every parent id of a row but its first, as text, in order. */
  private otherParentsSql(table: GraphTreeTable, edge: GraphTreeEdge): string {
    return `ARRAY(SELECT o.${edge.source}::text FROM ${edge.from} o WHERE o.${edge.target} = t.${table.id} AND o.${edge.source}::text <> (${this.firstParentSql(table, edge)}) ORDER BY o.${edge.source}::text)`;
  }

  /** The SQL giving a row's parent id as text, or NULL for a root. */
  private parentKeySql(dataSource: DataSource, table: GraphTreeTable): string {
    const { edge, metadata } = table;
    if (edge !== undefined) return this.firstParentSql(table, edge);
    if (metadata.treeType === "nested-set") {
      const left = this.sql.escapeName(
        dataSource,
        this.graph.requireTreeMetadata(
          metadata.nestedSetLeftColumn,
          `${metadata.name} is a nested-set tree without a left column`,
        ).databaseName,
      );
      const right = this.sql.escapeName(
        dataSource,
        this.graph.requireTreeMetadata(
          metadata.nestedSetRightColumn,
          `${metadata.name} is a nested-set tree without a right column`,
        ).databaseName,
      );
      return `(SELECT p.${table.id}::text FROM ${table.from} p WHERE p.${left} < t.${left} AND p.${right} > t.${right} ORDER BY p.${left} DESC LIMIT 1)`;
    }
    if (metadata.treeType === "materialized-path") {
      const path = this.sql.escapeName(
        dataSource,
        this.graph.requireTreeMetadata(
          metadata.materializedPathColumn,
          `${metadata.name} is a materialized-path tree without a path column`,
        ).databaseName,
      );
      return `substring(t.${path}::text from '${RENDER_TREES_PATH_PARENT_PATTERN}')`;
    }
    const parent = this.graph.requireTreeMetadata(
      metadata.treeParentRelation?.joinColumns[0],
      `${metadata.name} is a tree without a @TreeParent relation, so its parents cannot be read`,
    ).databaseName;
    return `t.${this.sql.escapeName(dataSource, parent)}::text`;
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

  /** The SQL that reads `table`'s rows by their parents, roots, and columns. */
  private treeSql(dataSource: DataSource, table: GraphTreeTable): GraphTreeSql {
    const parent = this.parentKeySql(dataSource, table);
    return {
      children: `(${parent}) = ANY($1::text[])`,
      columns: [
        `t.${table.id}::text AS "id"`,
        `${table.label} AS "label"`,
        `(${parent}) AS "parentId"`,
        ...(table.icon === undefined
          ? []
          : [`t.${table.icon}::text AS "icon"`]),
        ...(table.note === undefined
          ? []
          : [`t.${table.note}::text AS "note"`]),
        ...(table.edge === undefined
          ? []
          : [`${this.otherParentsSql(table, table.edge)} AS "otherParentIds"`]),
      ].join(", "),
      from: `${table.from} t`,
      roots: `(${parent}) IS NULL OR (${parent}) NOT IN (SELECT p.${table.id}::text FROM ${table.from} p)`,
    };
  }

  /**
   * The tree table `metadata` describes, with SQL names escaped.
   * @throws Error when it is not a tree.
   */
  private treeTable(
    dataSource: DataSource,
    metadata: EntityMetadata,
    fields?: GraphTreeFields,
  ): GraphTreeTable {
    const edge = this.graphTreeEdge(dataSource, metadata);
    if (edge === undefined) {
      this.graph.requireTreeMetadata(
        metadata.treeType,
        `${metadata.name} is not a @Tree entity, nor a @Graph entity whose edges join its own rows`,
      );
    }
    const primary = this.graph.requireTreeMetadata(
      metadata.primaryColumns.length === 1
        ? metadata.primaryColumns[0]
        : undefined,
      `${metadata.name} needs one primary key column to draw its tree`,
    );

    const name = metadata.columns.find(
      (column) => column.propertyName === "name",
    );
    const schema =
      metadata.schema === undefined
        ? ""
        : `${this.sql.escapeName(dataSource, metadata.schema)}.`;
    const id = this.sql.escapeName(dataSource, primary.databaseName);
    const label = this.sql.escapeName(
      dataSource,
      (name ?? primary).databaseName,
    );
    const fieldColumn = (property: string | undefined): string | undefined => {
      const column = metadata.columns.find(
        (candidate) => candidate.propertyName === property,
      );
      return column === undefined
        ? undefined
        : this.sql.escapeName(dataSource, column.databaseName);
    };

    return {
      edge,
      from: `${schema}${this.sql.escapeName(dataSource, metadata.tableName)}`,
      icon: fieldColumn(fields?.icon),
      id,
      label: `COALESCE(${label}::text, ${id}::text)`,
      metadata,
      note: fieldColumn(fields?.note),
    };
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
    const columns = this.columns.graphColumns(dataSource, metadata);
    const view = this.columns.resolveGraphView(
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
    return this.graph.limitTreeGraph(graph, options);
  }
}
