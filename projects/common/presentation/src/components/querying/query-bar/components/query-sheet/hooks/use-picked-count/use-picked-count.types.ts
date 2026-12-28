import type { QueryState } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";

// 🏷️ Types

/** The count of picks. */
export interface UsePickedCountResult {
  countPicked: (options: QueryState) => Record<AttributeStrip, number>;
}
