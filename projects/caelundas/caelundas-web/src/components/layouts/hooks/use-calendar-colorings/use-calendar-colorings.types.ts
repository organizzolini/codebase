import type { UseTableGroupRowResult } from "../../components/table/hooks/use-table-group-row/use-table-group-row.types";
import type { UseCalendarColorSchemesResult } from "./hooks/use-calendar-color-schemes/use-calendar-color-schemes.types";
import type { UseCalendarColorsResult } from "./hooks/use-calendar-colors/use-calendar-colors.types";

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
   * The createGroupColors of useTableGroupRow.
   */
  createGroupColors: UseTableGroupRowResult["createGroupColors"];
}
