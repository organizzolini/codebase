import type {
  QuerySortFacet,
  QueryState,
} from "../../../query-bar/query-bar.types";

// 🏷️ Types

/** The columns a link stands for, and the sorts needing none. */
export interface StatedColumnsDefaults<TSize extends number> {
  columns: readonly string[];
  isKeptSort: (field: string) => boolean;
  pageSize: TSize;
}

/** What a change of columns turns on. */
export type StatedColumnsParts<TSize extends number> = Pick<
  QueryState,
  "selecting" | "sorting"
> &
  Pick<StatedQueryParts<TSize>, "pagination">;

/** What a link stands for where it names nothing. */
export interface StatedQueryDefaults<TSize extends number> {
  grouping: readonly string[];
  pageSize: TSize;
  sorting: readonly QuerySortFacet[];
}

/** What a changed result turns on, and its page. */
export type StatedQueryParts<TSize extends number> = Pick<
  QueryState,
  "filtering" | "grouping" | "sorting"
> & { pagination?: undefined | { page: number; size: TSize } };

/**
 * A query written as briefly as a link can.
 */
export interface UseStatedQueryResult {
  /** The first page of these columns, sorted by none now hidden. */
  toColumnsQuery: <TSize extends number>(
    previous: Readonly<StatedColumnsParts<TSize>>,
    columns: readonly string[],
    defaults: Readonly<StatedColumnsDefaults<TSize>>,
  ) => StatedColumnsParts<TSize>;
  /** The query without its empty parts, a filter of no rules included. */
  toNamedParts: <TQuery extends Partial<QueryState>>(
    query: Readonly<TQuery>,
  ) => TQuery;
  /** The query without defaults, on the first page after a change. */
  toStatedQuery: <TSize extends number>(
    previous: Readonly<StatedQueryParts<TSize>>,
    next: Readonly<Pick<QueryState, "filtering" | "grouping" | "sorting">>,
    defaults: Readonly<StatedQueryDefaults<TSize>>,
  ) => StatedQueryParts<TSize>;
  /** The display options after a layout's ticks, those it hides kept. */
  toTickedDisplay: <TSlug extends string>(options: {
    /** Options of which one is ticked at most. */
    exclusive: ReadonlySet<string>;
    linked: readonly TSlug[];
    shown: readonly TSlug[];
    ticked: readonly TSlug[];
  }) => TSlug[];
}
