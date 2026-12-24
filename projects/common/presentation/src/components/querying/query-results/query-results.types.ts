import type {
  QueryCatalog,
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

/** Reads of one kind, by what their answers depend on. */
export type QueryReadCache<TAnswer> = Map<string, QueryReadEntry<TAnswer>>;

/** One read, and its answer once settled. */
export interface QueryReadEntry<TAnswer> {
  data?: TAnswer;
  promise: Promise<TAnswer>;
}

/** Answers read before drawing, each by its read's key, as plain data. */
export interface QueryResultsAhead<TRow> {
  levels: [string, QueryLevelAnswer][];
  /** What was asked, apart from its page. */
  request: string;
  rows: [string, QueryRowsAnswer<TRow>][];
}

/** What reading ahead takes of what draws the results. */
export type QueryResultsAheadOptions<TRow> = Pick<QueryCatalog, "pageSizes"> &
  Pick<
    QueryResultsShared<TRow>,
    "depth" | "readLevel" | "readRows" | "value"
  > & {
    /** The most reads made; none unbounded. */
    maximumReads?: number;
    /** Milliseconds after which reading stops. */
    timeLimit?: number;
  };

/** What one page of results remembers. */
export interface QueryResultsMemory<TRow> {
  /** Drawn headings' path keys, by their level's path key. */
  drawn: Map<string, readonly string[]>;
  /** A resized heading's path key, until it is back in view. */
  kept: Set<string>;
  levels: QueryReadCache<QueryLevelAnswer>;
  rows: QueryReadCache<QueryRowsAnswer<TRow>>;
}

/** What every level of the results is read and drawn with. */
export interface QueryResultsSettings<TRow> extends QueryResultsShared<TRow> {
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
  ) => Promise<QueryLevelAnswer>;
  /**
   * Reads one page of rows. The answer may depend only on what the API is sent
   * of the query and the path.
   */
  readRows: (
    query: QueryState,
    path: readonly string[],
  ) => Promise<QueryRowsAnswer<TRow>>;
  /** One row as a whole card. */
  renderCard: (row: TRow) => ReactNode;
  /** A cell for each column, the first a `th` with `scope="row"`. */
  renderCells: (row: TRow) => ReactNode;
  /** From `useResults`. */
  results: QueryResultsMemory<TRow>;
  rowKey: (row: TRow) => string;
  /** The query shown and read, its defaults filled in. */
  value: QueryState;
}

/** One page of rows, and how many there are. */
export interface QueryRowsAnswer<TRow> {
  rows: readonly TRow[];
  total: number;
}
