import type { GridLayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { CalendarView } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The event calendar's view for each grid layout.
 */
export const EVENT_CALENDAR_VIEWS: Readonly<
  Record<GridLayoutName, CalendarView>
> = {
  "calendar-day": "day",
  "calendar-month": "month",
  "calendar-week": "week",
};
