// 🏷️ Types

import type { SHAPE_SORT_FIELDS } from "./meander-sort.constants";
import type { SortDirection } from "./sort-direction.entities";

/** A shape column a sort may name. */
export type ShapeSortField = (typeof SHAPE_SORT_FIELDS)[number];

/** One sort of a query: what it orders by, and which way. */
export interface SortOrder {
  readonly direction: SortDirection;
  readonly target: SortTarget;
}

/** What a sort orders by. */
export type SortTarget =
  | { readonly characteristicId: number; readonly kind: "characteristic" }
  | { readonly column: ShapeSortField; readonly kind: "shape" };

/** A sort value as a cursor carries it. */
export type SortValue = boolean | number | string;
