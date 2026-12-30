import type {
  CalendarEventRecord,
  EventSpan,
  FacetFieldsFragment,
  LevelsGrouping,
  LoadedGroup,
} from "../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { EventGroupField } from "../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  GridLayoutName,
  TimelineScale,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { AllDayMode } from "./components/calendar-all-day/calendar-all-day.types";
import type { DateRangeNavigation } from "@codebase/presentation";

// 🏷️ Types

/**
 * The periods a bar spans: the month layout's, then the year's.
 */
export type BandKind = "half" | "month" | "quarter" | "week" | "year";

/**
 * The groups the cells draw, and what opens them in each place.
 */
export interface CalendarGroupsValue {
  /**
   * Colors an event of an open group as the loaded ones are; they stay uncolored when absent.
   */
  colorOf: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * The open groups, everywhere or in one place; `isOpenAt` reads them.
   */
  expanded: ReadonlySet<string>;
  /**
   * The groups whose last read failed; their cells draw no placeholders.
   */
  failed: ReadonlySet<string>;
  /**
   * The attribute fields and derived fields the grouping names, which name the groups the loaded events fall in.
   */
  fields: readonly EventGroupField[];
  /**
   * The groups' colors by attribute id; none when colors are off.
   */
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The levels the groups nest by.
   */
  grouping: LevelsGrouping;
  /**
   * The top level with the levels loaded beneath it; none before the first read, or without a grouping.
   */
  groups: null | readonly LoadedGroup[];
  /**
   * Opens or closes whole places; only those with no choice when filling.
   */
  setPlaces: (
    places: readonly string[],
    isOpen: boolean,
    isFilling?: boolean,
  ) => void;
  /**
   * The spans the groups' `spanCounts` count, in order; none unless read.
   */
  spans: readonly EventSpan[] | undefined;
  /**
   * Opens a closed group in one place, or closes an open one there.
   */
  toggle: (place: string, id: string) => void;
}

/**
 * Events and layout to draw, and a navigation reporter.
 */
export interface CalendarLayoutProperties {
  /**
   * How much of the week's all-day row shows; the groups when absent.
   */
  allDayMode?: AllDayMode | undefined;
  anchor: Date;
  /**
   * Colors an event of an open group as the loaded ones are; they stay uncolored when absent.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  compact: boolean;
  /**
   * The events the week and day draw in their hour grid, every timed event of the days shown; the month reads none.
   */
  events: readonly CalendarEventRecord[];
  /**
   * The attribute fields and derived fields the grouping may name; none when absent.
   */
  facets?: readonly FacetFieldsFragment[] | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The levels the groups nest by, whose first colors the hour grid's blocks.
   */
  grouping?: LevelsGrouping;
  layout: GridLayoutName;
  onAllDayModeChange?: ((mode: AllDayMode) => void) | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: DateRangeNavigation) => void;
  /**
   * Opens a day in another layout, from the menu of any date or bar button.
   */
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
  /**
   * The groups the load read for the grouped calendar; none before it lands.
   */
  tree: GroupTree | null;
}

/**
 * What a day's, or a year's month's, groups are drawn with.
 */
export interface DayGroupsView extends Pick<
  CalendarGroupsValue,
  "colorOf" | "expanded" | "failed" | "spans"
> {
  /**
   * The groups' colors by attribute id; none when colors are off.
   */
  colors: ReadonlyMap<string, string> | undefined;
  /**
   * The day's week, or the month's quarter, whose events through all of it its bar draws.
   */
  leftOut: EventSpan;
  timeZone: string;
}

/**
 * Opens a day, as `YYYY-MM-DD`, in a layout of that span.
 */
export type DayOpener = (level: TimelineScale, day: string) => void;

/**
 * A scale's layout: the vendored calendar's class names, page-or-content scrolling.
 */
export interface LayoutCalendarGeometry {
  classNames: Record<string, string>;
  contentClassName: string | undefined;
  scrollMode: "contained" | "page";
}

/**
 * What a button's menu opens in the other layouts.
 */
export interface LayoutOpening {
  /**
   * The span on screen, which the menu leaves out.
   */
  current: TimelineScale;
  day: string;
  /**
   * The menu opens no layout without it.
   */
  onOpenDay: DayOpener | undefined;
}

/**
 * What a bar's, or an all-day column's, groups are drawn with.
 */
export interface SpanGroupsView extends Pick<
  DayGroupsView,
  "colorOf" | "colors" | "expanded" | "failed" | "spans" | "timeZone"
> {
  /**
   * A span whose events another bar draws: a week's with its month, a day's with its week.
   */
  leftOut?: EventSpan | undefined;
  /**
   * Where its groups open, as `toPlace` names it.
   */
  place: string;
  /**
   * The period whose events through all of it are drawn.
   */
  span: EventSpan;
}
