// 🏷️ Types

/** What the link and strips order by. */
export type QuerySortKey =
  | "COUNT"
  | "DURATION"
  | "END"
  | "METRIC"
  | "NAME"
  | "ORDER"
  | "START"
  | "TAG";

/** One level of a sort as the web holds it. */
export interface QuerySortLevel {
  metric?: null | string | undefined;
  sortDirection?: null | SortDirection | undefined;
  sortKey: QuerySortKey;
  tag?: null | string | undefined;
}

/** Which way a sort level orders. */
export type SortDirection = "ASC" | "DESC";
