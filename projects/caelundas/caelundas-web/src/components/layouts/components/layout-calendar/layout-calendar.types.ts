import type {
  EventSpanInput,
  FacetFieldsFragment,
} from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  EventGroupLevelInput,
  LoadedGroup,
} from "../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { EventGroupField } from "../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { GridLayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ToolbarNavigation } from "../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { AllDayMode } from "./components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "./components/time-label/time-label.types";

// 🏷️ Types

/**
 * What an all-day column draws the loaded groups with.
 */
export interface AllDayColumnView extends Pick<
  DayGroupsView,
  "colorOf" | "colors" | "expanded" | "failed" | "timeZone"
> {
  day: string;
  /** Which of each group's span counts is the column's day. */
  spanIndex: number;
}

/**
 * What a month or week bar's groups are drawn with.
 */
export interface BandGroupsView extends Pick<
  DayGroupsView,
  "colorOf" | "colors" | "expanded" | "failed" | "spans" | "timeZone"
> {
  kind: "month" | "week";
  /**
   * A span whose events another bar draws: a week's with its month.
   */
  leftOut?: EventSpanInput | undefined;
  /**
   * The month or week, whose events through all of it the bar draws.
   */
  span: EventSpanInput;
}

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
   * The tag roots and derived fields the grouping names, which name the groups the loaded events fall in.
   */
  fields: readonly EventGroupField[];
  /**
   * The groups' colors by tag id; none when colors are off.
   */
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The levels the groups nest by.
   */
  grouping: readonly EventGroupLevelInput[];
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
  spans: readonly EventSpanInput[] | undefined;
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
   * The tag roots and derived fields the grouping may name; none when absent.
   */
  facets?: readonly FacetFieldsFragment[] | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The levels the groups nest by, whose first colors the hour grid's blocks.
   */
  grouping?: readonly EventGroupLevelInput[];
  layout: GridLayoutName;
  onAllDayModeChange?: ((mode: AllDayMode) => void) | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  /**
   * Opens the view below a day: the month's day opens its week, the week's its day.
   */
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
  /**
   * The groups the load read for the grouped month, week or day; none before it lands.
   */
  tree: GroupTree | null;
}

/**
 * What a day's groups are drawn with.
 */
export interface DayGroupsView extends Pick<
  CalendarGroupsValue,
  "colorOf" | "expanded" | "failed" | "spans"
> {
  /**
   * The groups' colors by tag id; none when colors are off.
   */
  colors: ReadonlyMap<string, string> | undefined;
  /**
   * The month, whose events through all of it its bar draws.
   */
  month: EventSpanInput;
  timeZone: string;
  /**
   * The day's week, whose events through all of it its bar draws.
   */
  week: EventSpanInput;
}

/**
 * A scale's layout: the vendored calendar's class names, page-or-content scrolling.
 */
export interface LayoutCalendarGeometry {
  classNames: Record<string, string>;
  contentClassName: string | undefined;
  scrollMode: "contained" | "page";
}
