import type { QueryState } from "../../../../query-bar.types";
import type { AttributeIndex, AttributePick } from "../../attribute-menu.types";

// 🏷️ Types

/** Writes a filter's tick. */
export interface UseFilterToggleResult {
  toggleFilter: (
    index: AttributeIndex,
    query: QueryState,
    options2: Readonly<AttributePick>,
  ) => QueryState;
}
