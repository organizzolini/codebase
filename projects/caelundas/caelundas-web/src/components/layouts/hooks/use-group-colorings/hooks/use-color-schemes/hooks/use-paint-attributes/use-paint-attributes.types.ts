import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { FacetPainter } from "../../../../calendar-color-schemes.types";

// 🏷️ Types

/**
 * What paint attributes gives.
 */
export interface UsePaintAttributesResult {
  /**
   * Gives each value of a field a palette color.
   */
  paintAttributes: (field: EventGroupField, offset: number) => FacetPainter;
}
