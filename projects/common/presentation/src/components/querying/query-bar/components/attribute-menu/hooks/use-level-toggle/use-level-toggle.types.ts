import type { QueryState } from "../../../../query-bar.types";
import type { AttributeIndex } from "../../attribute-menu.types";
import type { UseAttributePicksResult } from "../use-attribute-picks/use-attribute-picks.types";

// 🏷️ Types

/** Writes a level's tick. */
export interface UseLevelToggleResult {
  toggleLevel: (
    index: AttributeIndex,
    query: QueryState,
    at: {
      path: readonly string[];
      strip: "group" | "sort";
      toLevels: UseAttributePicksResult["toLevels"];
    },
  ) => QueryState;
}
