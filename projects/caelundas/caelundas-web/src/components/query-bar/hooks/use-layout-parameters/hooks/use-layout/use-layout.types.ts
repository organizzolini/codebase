import type { DayOpener } from "../../../../../layouts/components/layout-calendar/layout-calendar.types";
import type { LayoutName } from "../../layout-names.types";
import type { DateRangeValue } from "@codebase/presentation";

// 🏷️ Types

/**
 * The handlers that change layout and days.
 */
export interface UseLayoutResult {
  /** Shows the layout's period of a day. */
  handleDateChange: (date: Date) => void;
  /** Opens a day in another layout, or the timeline at another scale. */
  handleDayOpen: DayOpener;
  /** Shows the period of a day scrolled to, in the same history entry. */
  handleDayScroll: (day: string) => void;
  /** Switches the layout. */
  handleLayoutChange: (layout: LayoutName) => void;
  /** Writes the range a layout shows. */
  handleRangeChange: (layout: LayoutName, range: DateRangeValue) => void;
}
