import type { SortingFacetInput } from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  EventSpan,
  FacetsGrouping,
  LoadedGroup,
  ValuedAttribute,
} from "../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { EventGroupField } from "../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  GridLayoutName,
  TimelineScale,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type {
  DateRangeNavigation,
  QueryFilterRule,
} from "@codebase/presentation";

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
   * The facets the groups nest by.
   */
  grouping: FacetsGrouping;
  /**
   * The top facet with the facets loaded beneath it; none before the first read, or without a grouping.
   */
  groups: null | readonly LoadedGroup[];
  /**
   * Whether closed cards show as icons rather than names.
   */
  icons: boolean;
  /**
   * Opens or closes every group of some places.
   */
  setPlaces: (places: readonly string[], isOpen: boolean) => void;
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
  anchor: Date;
  /**
   * Colors an event of an open group as the loaded ones are; they stay uncolored when absent.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  compact: boolean;
  /**
   * The events of the week or day shown; the month reads none.
   */
  events: readonly CalendarEventRecord[];
  /**
   * What the weeks around the period are read under; none when absent.
   */
  filter?: readonly QueryFilterRule[] | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The facets the groups nest by, whose first colors the hour grid's blocks.
   */
  grouping?: FacetsGrouping;
  /**
   * Whether closed cards show as icons; as names when absent.
   */
  icons?: boolean | undefined;
  /**
   * Whether the groups divide each day of the week and day; they do not when absent.
   */
  isDivided?: boolean | undefined;
  /**
   * Whether the page scrolls the week and day, its filters floating over them.
   */
  isPageScrolling?: boolean | undefined;
  /**
   * Whether the events are still those of the link before.
   */
  isStale?: boolean | undefined;
  layout: GridLayoutName;
  onDateChange: (date: Date) => void;
  /**
   * Called with the day, as `YYYY-MM-DD`, that scrolling past the period stops on.
   */
  onDayScroll?: ((day: string) => void) | undefined;
  onNavigationChange: (navigation: DateRangeNavigation) => void;
  /**
   * Opens a day in another layout, from any button's menu.
   */
  onOpenDay?: DayOpener | undefined;
  /**
   * How the link orders the groups; by name when absent.
   */
  sort?: readonly SortingFacetInput[] | undefined;
  timeZone: string;
  /**
   * The groups the load read for the grouped calendar; none before it lands.
   */
  tree: GroupTree | null;
  /**
   * The attribute fields and derived fields the grouping may name; none when absent.
   */
  valuedAttributes?: readonly ValuedAttribute[] | undefined;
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
 * What a button's menu opens in the other layouts.
 */
export interface LayoutTarget {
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
