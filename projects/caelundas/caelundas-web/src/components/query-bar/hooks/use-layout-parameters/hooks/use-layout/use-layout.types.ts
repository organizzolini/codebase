import type { DayOpener } from "../../../../../layouts/components/layout-calendar/components/time-label/time-label.types";
import type { LayoutName } from "../../layout-names.types";
import type { DateRangeValue, RelativePeriod } from "@codebase/presentation";

// 🏷️ Types

/** A date rule's values: a current period's word, or two days. */
export type LinkDays = readonly [RelativePeriod] | readonly [string, string];

/**
 * The handlers that change layout and days.
 */
export interface UseLayoutResult {
  /** Shows the layout's period of a day. */
  handleDateChange: (date: Date) => void;
  /** Opens the layout below a day. */
  handleDayOpen: DayOpener;
  /** Switches the layout. */
  handleLayoutChange: (layout: LayoutName) => void;
  /** Writes the range a layout shows. */
  handleRangeChange: (layout: LayoutName, range: DateRangeValue) => void;
}
