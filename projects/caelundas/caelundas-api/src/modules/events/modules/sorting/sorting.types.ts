import type { CatalogMetric } from "../../../metrics/modules/measures/measures.types";
import type { RESERVED_SORT_FIELDS } from "./sorting.constants";

// 🏷️ Types

/** One key a sort orders events by. */
export interface OrderKey {
  direction: SortDirection;
  expression: string;
}

/** Which way SQL orders. */
export type SortDirection = "asc" | "desc";

/** A resolved sort level: reserved field, tag or metric. */
export type SortLevel =
  | {
      direction: SortDirection;
      kind: "metric";
      metric: CatalogMetric;
    }
  | {
      direction: SortDirection;
      kind: "tag";
      /** A tag root's or a tag's key. */
      tag: string;
    }
  | {
      direction: SortDirection;
      kind: (typeof RESERVED_SORT_FIELDS)[number];
    };

/** How tags rank when sorting by a tag. */
export interface TagRanks {
  /** The tag path that begins every tag beneath a root or a tag. */
  prefixes: ReadonlyMap<string, string>;
  /** Each tag's place in tree order. */
  ranks: ReadonlyMap<string, number>;
}
