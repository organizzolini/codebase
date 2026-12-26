import type { CatalogMetric } from "../../../metrics/modules/measures/measures.types";
import type { RESERVED_SORT_FIELDS } from "./sorting.constants";

// 🏷️ Types

/** One key a sort orders groups by. */
export interface OrderKey {
  direction: SortDirection;
  expression: string;
}

/** Which way SQL orders. */
export type SortDirection = "asc" | "desc";

/** A resolved sort level: reserved field, attribute or metric. */
export type SortLevel =
  | {
      /** An attribute root's or an attribute's key. */
      attribute: string;
      direction: SortDirection;
      kind: "attribute";
    }
  | {
      direction: SortDirection;
      kind: "metric";
      metric: CatalogMetric;
    }
  | {
      direction: SortDirection;
      kind: (typeof RESERVED_SORT_FIELDS)[number];
    };

/** The columns an attribute sort places events by. */
export interface SortPlaces {
  /** Each sort attribute's column of an event's least place under it. */
  places: ReadonlyMap<string, string>;
  /** The select items giving those columns, over links `l`. */
  selected: readonly string[];
}
