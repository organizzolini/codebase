import type { CatalogMetric } from "../../../metrics/modules/measures/measures.types";
import type { SortKey } from "../../events.entities";
import type { SORT_DIRECTIONS, SORT_LEVEL_KEYS } from "./sorting.constants";

// 🏷️ Types

/** Unvalidated sort level input. */
export interface EventSortLevelInput {
  metric?: null | string;
  sortDirection?: null | SortDirection;
  sortKey: SortKey;
  tag?: null | string;
}

/** One validated sort level of a grouped read. */
export type GroupSortLevel =
  | {
      direction: SortDirection;
      kind: "catalog-metric";
      metric: CatalogMetric;
    }
  | {
      kind: "standard";
      level: SortLevel;
    };

/** Which way a sort level orders. */
export type SortDirection = (typeof SORT_DIRECTIONS)[number];

/** One level of a sort, validated. */
export interface SortLevel {
  direction: SortDirection;
  key: SortLevelKey;
  /** For the `tag` key, a tag root's field id or the id of a tag. */
  tag?: string | undefined;
}

/** What a validated sort level orders by. */
export type SortLevelKey = (typeof SORT_LEVEL_KEYS)[number];

/** One key a sort orders events by. */
export interface SortOrder {
  direction: SortDirection;
  expression: string;
}

/** How tags rank when sorting by a tag. */
export interface TagRanks {
  /** The tag path that begins every tag beneath a root or a tag. */
  prefixes: ReadonlyMap<string, string>;
  /** Each tag's place in tree order. */
  ranks: ReadonlyMap<string, number>;
}
