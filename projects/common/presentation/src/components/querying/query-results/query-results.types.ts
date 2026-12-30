import type {
  QueryCatalogOption,
  QueryState,
} from "../query-bar/query-bar.types";
import type { QueryNavigationOptions } from "../query-link/query-link.types";
import type { ReactNode } from "react";

// 🏷️ Types

/** What an application says of a failure in place of the defaults. */
export interface QueryFailureDescription {
  /** What the reader can do about it, such as a link. */
  action?: ReactNode;
  title?: string | undefined;
}

/** One heading of a level. */
export interface QueryHeading {
  count: number;
  /** Its `group/filter` reference, which paths are made of. */
  filter: string;
  metrics: readonly {
    slug: string;
    value?: null | number | undefined;
  }[];
  name: string;
}

/** One page of headings, and how many there are. */
export interface QueryLevelAnswer {
  headings: readonly QueryHeading[];
  total: number;
}

/** What a read is given beside what it asks. */
export interface QueryReadContext {
  /** Aborted once nothing waits for the answer. */
  signal: AbortSignal;
}

/** What a table's rows open into. */
export interface QueryResultsDetail<TRow> {
  /** What a row's caret calls it. */
  nameOf: (row: TRow) => string;
  /** What an open row shows, or undefined for one that does not open. */
  render: (row: TRow) => ReactNode;
  /** Drawn at the row's end, before the caret. */
  renderEnd?: ((row: TRow) => ReactNode) | undefined;
}

/** What one page of results remembers. */
export interface QueryResultsMemory {
  /** Drawn headings' path keys, by their level's path key. */
  drawn: Map<string, readonly string[]>;
  /** A resized heading's path key, until it is back in view. */
  kept: Set<string>;
  /** The rows open into a detail, by their path and `rowKey` as a path key. */
  opened: Set<string>;
}

/** What every level of the results is read and drawn with. */
export interface QueryResultsSettings<TRow> extends QueryResultsShared<TRow> {
  /** How many columns a table has beside its carets', the end column included. */
  columnCount: number;
  /** Rows per page while the query names none, from the catalog's sizes. */
  defaultPageSize: number;
  /** Whether results are table rows or cards. */
  layout: "list" | "table";
  /** The metrics a metric's slug is named by. */
  metrics: readonly QueryCatalogOption[];
  /** The page sizes a heading's pager offers. */
  pageSizes?: readonly number[] | undefined;
  /** What the query asks of an API, apart from its page, by `toRequest`. */
  request: string;
}

/** What the application gives, which every level takes unchanged. */
export interface QueryResultsShared<TRow> {
  /** The narrowest a card may be, as a CSS length; 12rem unnamed. */
  cardMinimumWidth?: string | undefined;
  /** All the table's columns after the carets', the first included. */
  columns: readonly QueryCatalogOption[];
  /** How many levels headings nest by; 0 draws rows alone. */
  depth: number;
  /** Retitles a failure, or adds an action to it. */
  describeFailure?:
    | ((error: Error) => QueryFailureDescription | undefined)
    | undefined;
  /** What a table's rows open into; cards ignore it. */
  detail?: QueryResultsDetail<TRow> | undefined;
  /** What is listed, in the plural, as in "The items could not be read". */
  noun: string;
  /**
   * The page's handler wrapped by `useOpenPaths`'s `changeQuery`: opening and
   * paging headings call it, and only it keeps the link within bounds.
   */
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  /**
   * Reads one level's headings. The answer may depend only on what the API is
   * sent of the query, its selected metrics and the path.
   */
  readLevel: (
    query: QueryState,
    path: readonly string[],
    read: QueryReadContext,
  ) => Promise<QueryLevelAnswer>;
  /**
   * Reads one page of rows. The answer may depend only on what the API is sent
   * of the query and the path.
   */
  readRows: (
    query: QueryState,
    path: readonly string[],
    read: QueryReadContext,
  ) => Promise<QueryRowsAnswer<TRow>>;
  /** One row as a whole card. */
  renderCard: (row: TRow) => ReactNode;
  /** A cell for each column, the first a `th` with `scope="row"`. */
  renderCells: (row: TRow, isOpen: boolean) => ReactNode;
  /** From `useResults`. */
  results: QueryResultsMemory;
  rowKey: (row: TRow) => string;
  /** The query shown and read, its defaults filled in. */
  value: QueryState;
}

/** One page of rows, and how many there are. */
export interface QueryRowsAnswer<TRow> {
  rows: readonly TRow[];
  total: number;
}
