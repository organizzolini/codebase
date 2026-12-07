import type { CalendarSymbols } from "../../../components/events/event-glyphs/calendar-symbols.types";
import type { DayOpener } from "../../../components/layouts/month/month.types";
import type { AllDayMode } from "../../../components/layouts/week/components/calendar-all-day/calendar-all-day.types";
import type { DateRangeValue } from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { QueryParameters } from "../../params/use-query-parameters/use-query-parameters.types";
import type { LayoutName, TimelineScale } from "./layout-names.types";

// 🏷️ Types

/**
 * A change to the layout's keys and the page.
 */
export type LayoutChange = Partial<
  LayoutParameters & Pick<QueryParameters, "page">
>;

/**
 * Layout parameters: which layout shows, its start day, and its look.
 */
export interface LayoutParameters {
  /**
   * The layout the calendar shows; the month when absent.
   */
  layout?: LayoutName | undefined;
  /**
   * How much of the week and day's all-day row shows: `c` one slim row, `e` every event; the facet groups when absent.
   */
  "layout.ad"?: "c" | "e" | undefined;
  /**
   * `false` when events are drawn without their colors; colored when absent.
   */
  "layout.colors"?: false | undefined;
  /**
   * `true` when the metric layouts also measure the period before, to show the change; off when absent.
   */
  "layout.compare"?: true | undefined;
  /**
   * The day the layout shows, as `YYYY-MM-DD`; today when absent.
   */
  "layout.date"?: string | undefined;
  /**
   * The last day a range layout shows, as `YYYY-MM-DD`; the date's whole
   * month when absent.
   */
  "layout.end"?: string | undefined;
  /**
   * The span the timeline shows at once; a month when absent.
   */
  "layout.scale"?: TimelineScale | undefined;
  /**
   * `emojis` when events are drawn with their emoji; their icons when absent.
   */
  "layout.symbols"?: "emojis" | undefined;
}

/**
 * What the layout controls write to the link.
 */
export interface UseLayoutParametersResult {
  handleAllDayModeChange: (mode: AllDayMode) => void;
  handleColorsChange: (enabled: boolean) => void;
  handleCompareChange: (enabled: boolean) => void;
  handleDateChange: (date: Date) => void;
  handleDayOpen: DayOpener;
  handleLayoutChange: (layout: LayoutName) => void;
  handleRangeChange: (layout: LayoutName, range: DateRangeValue) => void;
  handleScaleChange: (scale: TimelineScale) => void;
  handleSymbolsChange: (symbols: CalendarSymbols) => void;
  /**
   * The layout's link keys, read once for the whole page.
   */
  params: LayoutParameters;
}
