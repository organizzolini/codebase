import type { EventSortLevelInput } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/** The handlers, column ids and sorts a header's actions use. */
export interface HeaderActionContext {
  ids: readonly string[];
  onColumnsChange?:
    | ((columns: readonly string[] | undefined) => void)
    | undefined;
  onSortChange?:
    | ((sort: EventSortLevelInput[] | undefined) => void)
    | undefined;
  sort: readonly EventSortLevelInput[];
}

/** The key and tag a sort orders by. */
export type SortTarget = Pick<EventSortLevelInput, "sortKey" | "tag">;
