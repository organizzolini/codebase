import type { SORT_DIRECTIONS, SORT_KEYS } from "./sorting.constants";

// 🏷️ Types

/** Which way a sort level orders. */
export type SortDirection = (typeof SORT_DIRECTIONS)[number];

/** What a sort level orders by. */
export type SortKey = (typeof SORT_KEYS)[number];

/** One level of a sort, validated. */
export interface SortLevel {
  direction: SortDirection;
  key: SortKey;
  /** For the `metric` key, the metric slug; the events read none. */
  metric?: string | undefined;
  /** For the `tag` key, a tag root's field id or the id of a tag. */
  tag?: string | undefined;
}

/** How tags rank when sorting by a tag. */
export interface TagRanks {
  /** The tag path that begins every tag beneath a root or a tag. */
  prefixes: ReadonlyMap<string, string>;
  /** Each tag's place in tree order. */
  ranks: ReadonlyMap<string, number>;
}
