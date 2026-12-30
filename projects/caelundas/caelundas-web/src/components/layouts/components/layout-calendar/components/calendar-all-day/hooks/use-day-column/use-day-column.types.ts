import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { UseSpanGroupsResult } from "../../../../hooks/use-span-groups/use-span-groups.types";
import type { AllDayColumn } from "../../calendar-all-day.types";

// 🏷️ Types

/**
 * What draws a column's groups.
 */
export interface UseDayColumnProperties {
  toSpanGroups: UseSpanGroupsResult["toSpanGroups"];
}

/**
 * What day column gives.
 */
export interface UseDayColumnResult {
  /**
   * A day's column, less what runs through a wider span the row draws once.
   */
  toColumn: (day: string, leftOut: EventSpan | undefined) => AllDayColumn;
}
