import type {
  EventGroupKeyFieldsFragment,
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { GridLayoutName } from "../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { ToolbarNavigation } from "../../../hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.types";
import type { EventFilterQuery } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  LoadedGroup,
  PageData,
} from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";
import type { DayOpener } from "../../time-labels/time-label/time-label.types";
import type { AllDayMode } from "./components/calendar-all-day/calendar-all-day.types";

// 🏷️ Types

/**
 * The groups the cells draw, and what opens them on every day.
 */
export interface CalendarGroupsValue {
  /**
   * Colors an event of an open group as the loaded ones are; they stay uncolored when absent.
   */
  colorOf: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * The ids of the open groups, shared with the link.
   */
  expanded: ReadonlySet<string>;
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
   * Opens the groups, on top of those that are open or of the set given.
   */
  open: (ids: readonly string[], base?: ReadonlySet<string>) => void;
  /**
   * Opens a closed group, or closes an open one.
   */
  toggle: (id: string) => void;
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
  /**
   * The filter the groups are read under, as the events are; none when absent.
   */
  filter?: EventFilterQuery | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The levels the groups are read by, whose first colors the hour grid's blocks; none reads no groups.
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
  /**
   * Called with where the top level of the groups stands, once it is read.
   */
  onPageChange?: ((page: PageData) => void) | undefined;
  /**
   * How the groups are ordered; as the API gives them when absent.
   */
  sort?: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

/**
 * What a day's groups are drawn with.
 */
export interface DayGroupsView extends Pick<
  CalendarGroupsValue,
  "colorOf" | "expanded"
> {
  /**
   * The ids of the events a week or month band draws, which the day's groups leave out.
   */
  banded: ReadonlySet<string>;
  /**
   * The groups' colors by tag id; none when colors are off.
   */
  colors: ReadonlyMap<string, string> | undefined;
  timeZone: string;
}

/**
 * A level's events in one group, and its key.
 */
export interface KeyedBucket {
  events: CalendarEventRecord[];
  key: EventGroupKeyFieldsFragment | null;
}

/**
 * What groups loaded events by their keys: grouping, fields, colors.
 */
export interface KeyedGroupsView extends Pick<
  CalendarGroupsValue,
  "colorOf" | "fields" | "grouping"
> {
  colors: ReadonlyMap<string, string> | undefined;
}

/**
 * A group, or the root, whose events a level splits.
 */
export interface KeyedParent {
  children: EventGroupNode[];
  events: readonly CalendarEventRecord[];
  id: string;
  key: null | string;
  label?: string;
  tagPath?: null | string;
}

/**
 * A scale's layout: the vendored calendar's class names, page-or-content scrolling.
 */
export interface LayoutCalendarGeometry {
  classNames: Record<string, string>;
  contentClassName: string | undefined;
  scrollMode: "contained" | "page";
}
