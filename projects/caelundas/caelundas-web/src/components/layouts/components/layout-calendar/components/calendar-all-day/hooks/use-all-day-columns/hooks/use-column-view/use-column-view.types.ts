import type { AllDayColumnView } from "../../../../../../layout-calendar.types";
import type { PlacedGroupsView } from "../../../../../calendar-open-groups/calendar-open-groups.types";

// 🏷️ Types

/**
 * What columnView gives.
 */
export interface UseColumnViewResult {
  /**
   * What a column draws: the events running through its day.
   */
  toColumnView: (column: Readonly<AllDayColumnView>) => PlacedGroupsView;
}
