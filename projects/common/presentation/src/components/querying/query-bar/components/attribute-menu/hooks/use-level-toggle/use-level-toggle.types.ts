import type { QueryState } from "../../../../query-bar.types";
import type { AttributeIndex } from "../../attribute-menu.types";

// 🏷️ Types

/** DOCT:use-level-toggle */
export interface UseLevelToggleResult {
  toggleLevel: (
    index: AttributeIndex,
    query: QueryState,
    options2: { path: readonly string[]; strip: "group" | "sort" },
  ) => QueryState;
}
