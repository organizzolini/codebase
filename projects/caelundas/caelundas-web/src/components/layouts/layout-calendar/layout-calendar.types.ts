// 🏷️ Types

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { CalendarNavigation } from "../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { GridLayoutName } from "../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { DayOpener } from "../../time-labels/time-label/time-label.types";
import type { AllDayMode } from "./components/calendar-all-day/calendar-all-day.types";

/**
 * A scale's layout: the vendored calendar's class names, page-or-content scrolling.
 */
export interface LayoutCalendarGeometry {
  classNames: Record<string, string>;
  contentClassName: string | undefined;
  scrollMode: "contained" | "page";
}

/**
 * Events and layout to draw, and a navigation reporter.
 */
export interface LayoutCalendarProperties {
  /**
   * How much of the week's all-day row shows; the groups when absent.
   */
  allDayMode?: AllDayMode | undefined;
  anchor: Date;
  className?: string;
  compact: boolean;
  events: readonly CalendarEventRecord[];
  /**
   * The tag roots, which rank groups sorted by a tag.
   */
  facets?: readonly FacetFieldsFragment[] | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The levels whose first groups the busy cells; the default's when empty.
   */
  grouping?: readonly EventGroupLevelInput[];
  /**
   * The API's order of the groups; by their tags' order when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  layout: GridLayoutName;
  onAllDayModeChange?: ((mode: AllDayMode) => void) | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  /**
   * Opens the view below a day: the month's day opens its week, the week's its day.
   */
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
}
