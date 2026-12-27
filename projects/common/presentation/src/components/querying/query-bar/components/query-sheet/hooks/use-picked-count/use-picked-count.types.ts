import type { QueryState } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";

// 🏷️ Types

/** DOCT:use-picked-count */
export interface UsePickedCountResult {
  countPicked: (options: QueryState) => Record<AttributeStrip, number>;
}
