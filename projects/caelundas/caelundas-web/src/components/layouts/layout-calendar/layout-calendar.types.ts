import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { GridLayoutName } from "../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { ToolbarNavigation } from "../../../hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.types";
import type { EventFilterQuery } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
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
 * The events the bars draw out of each group, by its id.
 */
export type BandedGroups = ReadonlyMap<string, readonly CalendarEventRecord[]>;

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
  /**
   * Whole-week events the grouped month's bars draw.
   */
  spanning: readonly CalendarEventRecord[];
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
   * The events a week or month band draws, by group, which the day's groups leave out.
   */
  banded: BandedGroups;
  /**
   * The groups' colors by tag id; none when colors are off.
   */
  colors: ReadonlyMap<string, string> | undefined;
  timeZone: string;
}

/**
 * A scale's layout: the vendored calendar's class names, page-or-content scrolling.
 */
export interface LayoutCalendarGeometry {
  classNames: Record<string, string>;
  contentClassName: string | undefined;
  scrollMode: "contained" | "page";
}
