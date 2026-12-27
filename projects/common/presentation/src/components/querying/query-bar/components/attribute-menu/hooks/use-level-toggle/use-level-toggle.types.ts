import type { QueryState } from "../../../../query-bar.types";
import type { AttributeIndex } from "../../attribute-menu.types";

// 🏷️ Types

/** Writes a level's tick. */
export interface UseLevelToggleResult {
  toggleLevel: (
    index: AttributeIndex,
    query: QueryState,
    options2: { path: readonly string[]; strip: "group" | "sort" },
  ) => QueryState;
}
