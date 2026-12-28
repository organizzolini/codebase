import type {
  QuerySortLevel,
  QueryState,
} from "../../../query-bar/query-bar.types";

// 🏷️ Types

/** What a link stands for where it names nothing. */
export interface StatedQueryDefaults<TSize extends number> {
  grouping: readonly string[];
  pageSize: TSize;
  sorting: readonly QuerySortLevel[];
}

/** What a changed result turns on, and the page it is read at. */
export type StatedQueryParts<TSize extends number> = Pick<
  QueryState,
  "filtering" | "grouping" | "sorting"
> & { pagination?: undefined | { page: number; size: TSize } };

/**
 * A query written as briefly as a link can.
 */
export interface UseStatedQueryResult {
  /** The sorts by a column still shown, or by what needs none. */
  dropHiddenSorts: <TSort extends QuerySortLevel>(
    sorts: readonly TSort[] | undefined,
    columns: readonly string[],
    isKept: (field: string) => boolean,
  ) => TSort[];
  /** The query without the parts naming nothing, a filter of no rules one. */
  toNamedParts: <TQuery extends Partial<QueryState>>(
    query: Readonly<TQuery>,
  ) => TQuery;
  /** The filter, grouping and sort, none for a default, and the page, the first after a change. */
  toStatedQuery: <TSize extends number>(
    previous: Readonly<StatedQueryParts<TSize>>,
    next: Readonly<Pick<QueryState, "filtering" | "grouping" | "sorting">>,
    defaults: Readonly<StatedQueryDefaults<TSize>>,
  ) => StatedQueryParts<TSize>;
  /** The selection; none when it names nothing but the default columns. */
  toStatedSelecting: (
    columns: readonly string[],
    metrics: readonly string[] | undefined,
    standard: readonly string[],
  ) => QueryState["selecting"];
  /** The display options with a layout's ticks in place of those it shows, the hidden ones kept; ticking one of `exclusive` clears the rest. */
  toTickedDisplay: <TSlug extends string>(options: {
    exclusive: ReadonlySet<string>;
    linked: readonly TSlug[];
    shown: readonly TSlug[];
    ticked: readonly TSlug[];
  }) => TSlug[];
}
