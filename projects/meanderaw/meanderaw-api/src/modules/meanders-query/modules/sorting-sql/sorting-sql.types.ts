import type {
  NamedAttribute,
  SqlStatement,
} from "../query-lookup/query-lookup.types";
import type { SortOrder } from "@codebase/interface";

// 🏷️ Types

/** A row of a page that holds a meander. */
export type FoundMeanderRow = {
  [Column in keyof MeanderPageRow]: NonNullable<MeanderPageRow[Column]>;
};

/** A row of a page; a page past the end holds none. */
export interface MeanderPageRow {
  readonly code: null | string;
  readonly columns: null | string;
  readonly id: null | string;
  readonly is_hardcoded: boolean | null;
  readonly lattice: null | string;
  readonly repeats: null | string;
  readonly rows: null | string;
  readonly symmetrical_codes: null | string;
  /** The meanders kept. */
  readonly total: number;
}

/** What a page of meanders is compiled from. */
export interface PageInput {
  /** The statement selecting the `id` of each meander kept. */
  readonly filtered: Omit<SqlStatement, "sort">;
  readonly keys: readonly SortKey[];
  readonly page: number;
  readonly size: number;
}

/** One sort level: a field, and which way. */
export interface SortKey {
  readonly field: NamedAttribute;
  readonly order: SortOrder;
}

/** What the sort keys add to a page's statement. */
export interface SortPlan {
  /** The statement reading the keys' numbers, if any. */
  readonly clauses: string[];
  /** The columns of the sorted meanders. */
  readonly columns: string[];
  readonly join: string;
  /** Each column to order by, and which way. */
  readonly terms: Map<string, string>;
}
