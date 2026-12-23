import type { QuerySortLevel } from "../../query-bar.types";

// 🏷️ Types

/** What a pick is made against. */
export interface SortPickContext {
  exclusiveSorts: readonly (readonly string[])[] | undefined;
  /** The levels drawn, the standing default among them. */
  levels: readonly QuerySortLevel[];
  standing: QuerySortLevel | undefined;
}
