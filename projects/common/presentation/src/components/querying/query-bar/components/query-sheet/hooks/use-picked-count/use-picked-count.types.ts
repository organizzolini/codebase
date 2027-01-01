import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";

// 🏷️ Types

/** The count of picks. */
export interface UsePickedCountResult {
  countPicked: (options: QueryState) => Record<AttributeStrip, number>;
}
