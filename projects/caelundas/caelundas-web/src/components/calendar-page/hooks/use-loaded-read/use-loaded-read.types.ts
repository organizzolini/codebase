import type { PageData } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { CalendarData } from "../../components/index-calendar/calendar-loader.types";

// 🏷️ Types

/**
 * What loadedRead gives.
 */
export interface UseLoadedReadResult {
  /**
   * The groups and metrics a load read for the layout shown.
   */
  findLoadedFor: (
    loaded: Readonly<Pick<CalendarData, "groups" | "layout" | "metrics">>,
    layout: LayoutName,
  ) => Pick<CalendarData, "groups" | "metrics">;
  /**
   * Where the table stands among its pages.
   */
  findPagePlace: (
    loaded: Readonly<Pick<CalendarData, "groups" | "layout" | "page">>,
    layout: LayoutName,
  ) => null | PageData;
  /**
   * How many results a load read for the layout shown.
   */
  findTotal: (
    loaded: Readonly<
      Pick<CalendarData, "events" | "groups" | "layout" | "page">
    >,
    layout: LayoutName,
  ) => number | undefined;
  /**
   * Whether the load was for the layout and day shown.
   */
  isLoadedFor: (
    loaded: Readonly<Pick<CalendarData, "anchor" | "layout">>,
    layout: LayoutName,
    anchor: Date,
  ) => boolean;
}
