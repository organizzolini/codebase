import type { AllDayMode } from "../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../../../../../../../layouts/components/layout-calendar/components/time-label/time-label.types";
import type { DISPLAY_SLUGS } from "../../../../../../query-string.constants";
import type { DateRangeValue } from "../../../../../date-facet/components/calendar-date-picker/calendar-date-picker.types";
import type { QueryParameters } from "./hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "./layout-names.types";

// 🏷️ Types

/** One name of the link's `display`. */
export type DisplaySlug = (typeof DISPLAY_SLUGS)[number];

/**
 * Layout parameters: which layout shows, and its look.
 */
export interface LayoutParameters {
  /**
   * How the page looks; colored when absent.
   */
  display?: DisplaySlug[] | undefined;
  /**
   * The layout the calendar shows; the month when absent.
   */
  layout?: LayoutName | undefined;
}

/**
 * What the layout controls write to the link.
 */
export interface UseLayoutParametersResult {
  handleAllDayModeChange: (mode: AllDayMode) => void;
  handleDateChange: (date: Date) => void;
  handleDayOpen: DayOpener;
  handleLayoutChange: (layout: LayoutName) => void;
  handleRangeChange: (layout: LayoutName, range: DateRangeValue) => void;
  /**
   * The layout's link keys, read once for the whole page.
   */
  params: LayoutParameters & Pick<QueryParameters, "filter">;
}
