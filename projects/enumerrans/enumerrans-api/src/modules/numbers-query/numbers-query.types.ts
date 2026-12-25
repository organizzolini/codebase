import type {
  NumbersQueryRequest,
  NumbersSorting,
} from "../requests/requests.types";
import type { AnalyticalSort } from "@codebase/persistence";

// 🏷️ Types

/** A row of a level's statement, with a column per metric asked. */
export interface LevelRow {
  /** Null, with `count`, when the page holds no heading. */
  readonly count: null | number;
  /** How many numbers the path holds, whatever headings are chosen. */
  readonly items: number;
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

/** One statement and the values its placeholders bind. */
export interface NumbersStatement {
  readonly parameters: unknown[];
  /** Its final order, ending unique in the result. */
  readonly sort: AnalyticalSort;
  readonly sql: string;
}
