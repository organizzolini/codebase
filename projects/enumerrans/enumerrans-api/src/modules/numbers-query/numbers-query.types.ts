import type { AnalyticalSort } from "@codebase/persistence";

// 🏷️ Types

/** A row of a level's statement, with a column per metric asked. */
export interface LevelRow {
  /** Null, with `count`, when the page holds no heading. */
  readonly count: null | number;
  /** How many numbers the path holds, whatever headings are chosen. */
  readonly items: number;
  /** The place of the path answered. */
  readonly path: number;
  readonly [metric: string]: null | number | string;
  readonly slug: null | string;
  /** How many headings have numbers. */
  readonly total: number;
}

/** Where the statements read: DuckLake's table, or the view it copies. */
export type NumbersRelation =
  | "enumerrans_analytical.numbers"
  | "enumerrans_analytical.numbers_source";

/** A row of the numbers statement. */
export interface NumbersRow {
  /** Null when the page holds no number; a `bigint`, so maybe text. */
  readonly id: null | number | string;
  /** The place of the path answered. */
  readonly path: number;
  /** How many numbers are kept. */
  readonly total: number;
}

/** One statement and the values its placeholders bind. */
export interface NumbersStatement {
  readonly parameters: unknown[];
  /** Its final order, ending unique in the result. */
  readonly sort: AnalyticalSort;
  readonly sql: string;
}
