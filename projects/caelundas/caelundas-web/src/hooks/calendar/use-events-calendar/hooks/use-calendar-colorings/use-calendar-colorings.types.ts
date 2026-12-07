import type { UseTableGroupRowResult } from "../../../../skyfield/use-table-group-row/use-table-group-row.types";
import type { UseCalendarColorSchemesResult } from "../../../use-calendar-color-schemes/use-calendar-color-schemes.types";
import type { UseCalendarColorsResult } from "../../../use-calendar-colors/use-calendar-colors.types";
import type { UseEventsCalendarResult } from "../../use-events-calendar.types";

// 🏷️ Types

/**
 * What calendar colorings gives.
 */
export interface UseCalendarColoringsResult {
  /**
   * The colorEvents of useCalendarColors.
   */
  colorEvents: UseCalendarColorsResult["colorEvents"];
  /**
   * The createColorScheme of useCalendarColorSchemes.
   */
  createColorScheme: UseCalendarColorSchemesResult["createColorScheme"];
  /**
   * The createDatePicker of useEventsCalendar.
   */
  createDatePicker: UseEventsCalendarResult["createDatePicker"];
  /**
   * The createGroupColors of useTableGroupRow.
   */
  createGroupColors: UseTableGroupRowResult["createGroupColors"];
}
