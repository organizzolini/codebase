import type { FilterTreeNode } from "../requests/requests.types";

// 🏷️ Types

/** A row of a level's statement, with a column per metric asked. */
export interface LevelRow {
  /** Null, with `count`, when the page holds no heading. */
  readonly count: null | number;
  readonly [metric: string]: null | number | string;
  readonly slug: null | string;
  /** How many headings have numbers. */
  readonly total: number;
}

/** What a reached level's statement is assembled from. */
export interface LevelStatementInput {
  readonly condition: string;
  readonly count: NumbersSorting | undefined;
  /** The statement's parameters so far, which the page extends. */
  readonly parameters: unknown[];
  readonly relation: NumbersRelation;
  readonly request: NumbersQueryRequest;
}

/** A validated query, as the two statements read it. */
export interface NumbersQueryRequest {
  /** `group/filter` headings; a level naming none keeps all. */
  readonly chosenHeadings?: readonly string[];
  readonly filter?: FilterTreeNode;
  /** The grouping's slugs, top level first. */
  readonly levels?: readonly string[];
  /** Metric slugs, measured per heading. */
  readonly metrics?: readonly string[];
  readonly page: { readonly limit: number; readonly offset: number };
  /** The `group/filter` headings opened. */
  readonly path?: readonly string[];
  readonly sorting?: readonly NumbersSorting[];
}

/** Where the statements read: DuckLake's table, or the view it copies. */
export type NumbersRelation =
  | "enumerrans_analytical.numbers"
  | "enumerrans_analytical.numbers_source";

/** A row of the numbers statement. */
export interface NumbersRow {
  /** How many numbers are kept. */
  readonly total: number;
  /** Null when the page holds no number. */
  readonly value: null | number;
}

/** A sorting level: `count`, `value`, a field or sortable tag. */
export interface NumbersSorting {
  readonly field: string;
  readonly order: "ascending" | "descending";
}

/** One statement and the values its placeholders bind. */
export interface NumbersStatement {
  readonly parameters: unknown[];
  readonly sql: string;
}

/** What `sorting` orders by, and the number columns it reads. */
export interface SortKey {
  readonly columns: readonly string[];
  readonly key: string;
}
