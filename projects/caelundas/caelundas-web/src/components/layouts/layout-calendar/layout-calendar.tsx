import { useLayoutCalendarGroups } from "../../../hooks/layout-calendar/use-layout-calendar-groups/use-layout-calendar-groups";
import { useLayoutCalendar } from "../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar";
import { toCalendarQuery } from "../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar.utilities";
import { useLayoutOpen } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutPaging } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useGroupLevels } from "../../../hooks/query-data/use-group-levels/use-group-levels";
import { useKeptGroups } from "../../../hooks/query-data/use-kept-groups/use-kept-groups";
import { LayoutGroupsError } from "../../layout-states/layout-groups-error/layout-groups-error";

import { LayoutCalendarMonth } from "./components/layout-calendar-month/layout-calendar-month";
import { LayoutCalendarWeek } from "./components/layout-calendar-week/layout-calendar-week";
import {
  CalendarGroupsContext,
  NO_FACETS,
  NO_GROUPING,
} from "./layout-calendar.constants";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { CalendarNavigation } from "../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { GridLayoutName } from "../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { EventFilterQuery } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { PageData } from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";
import type { DayOpener } from "../../time-labels/time-label/time-label.types";
import type { AllDayMode } from "./components/calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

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
  onNavigationChange: (navigation: CalendarNavigation) => void;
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

// 🧩 Component

/**
 * Renders the month, week or day in the vendored event calendar; its cells draw the groups, read a level at a time, as pills.
 */
export function LayoutCalendar(
  properties: Readonly<LayoutCalendarProperties>,
): ReactNode {
  const {
    anchor,
    className,
    colorOf,
    facets = NO_FACETS,
    filter,
    groupColors,
    grouping = NO_GROUPING,
    layout,
    onDateChange,
    onNavigationChange,
    onOpenDay,
    onPageChange,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  // The levels are read here, at the top, so the stack of a read stays shallow beneath the calendar.
  const open = useLayoutOpen();
  const query = toCalendarQuery({ anchor, filter, grouping, layout, sort });
  const levels = useGroupLevels(query, open.state.expanded, open.prune);
  useLayoutSync({ levels, onPageChange, open, query });
  useLayoutPaging({ ...levels, open: open.state.expanded });
  // The groups last read stay drawn while a changed query reads its top level again, so the cells stay in place.
  const { groups } = useKeptGroups(levels.groups);
  const shared = useLayoutCalendarGroups({
    colorOf,
    dispatch: open.dispatch,
    expanded: open.state.expanded,
    facets,
    groupColors,
    grouping,
    groups,
  });
  const calendar = useLayoutCalendar({
    ...properties,
    fields: shared.value.fields,
  });

  // 🏗 Setup

  // 💪 Handlers
  const handleRetry = (): void => {
    levels.retry(open.state.expanded);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // A failed first read shows as the page's error, as a failed load does.
  if (levels.error !== null && levels.groups === null) {
    throw levels.error;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar"
      style={{ display: "contents" }}
    >
      <LayoutGroupsError
        error={levels.error}
        onRetry={handleRetry}
        subject="calendar"
      />
      <CalendarGroupsContext value={shared.value}>
        {layout === "month" ? (
          <LayoutCalendarMonth
            anchor={anchor}
            calendar={calendar}
            groupColors={groupColors}
            mode={properties.allDayMode}
            onDateChange={onDateChange}
            onNavigationChange={onNavigationChange}
            onOpenDay={onOpenDay}
            timeZone={timeZone}
          />
        ) : (
          <LayoutCalendarWeek
            calendar={calendar}
            onDateChange={onDateChange}
            onNavigationChange={onNavigationChange}
            scale={layout}
          />
        )}
      </CalendarGroupsContext>
    </div>
  );
}
