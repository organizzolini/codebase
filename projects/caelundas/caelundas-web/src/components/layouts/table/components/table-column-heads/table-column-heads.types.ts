import type { QuerySortLevel } from "../../../../querying/query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/** The handlers, column ids and sorts a header's actions use. */
export interface HeaderActionContext {
  ids: readonly string[];
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  sort: readonly QuerySortLevel[];
}

/** The key and tag a sort orders by. */
export type SortTarget = Pick<QuerySortLevel, "sortKey" | "tag">;
