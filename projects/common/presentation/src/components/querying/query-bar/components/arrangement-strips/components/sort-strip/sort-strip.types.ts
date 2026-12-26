import type { QuerySortLevel } from "../../../../query-bar.types";

// 🏷️ Types

/** What a cap on levels is worked out from. */
export interface SortLimitContext {
  /** The written levels' fields. */
  fields: readonly string[];
  maximum: number | undefined;
  /** The sorts that replace one another. */
  sets: readonly (readonly string[])[];
}

/** What a pick is made against. */
export interface SortPickContext {
  exclusiveSorts: readonly (readonly string[])[] | undefined;
  /** The levels drawn, the standing default among them. */
  levels: readonly QuerySortLevel[];
  standing: QuerySortLevel | undefined;
}
