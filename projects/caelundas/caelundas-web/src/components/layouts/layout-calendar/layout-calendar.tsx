import { useMemo } from "react";

import { useLayoutCalendarGroups } from "../../../hooks/layout-calendar/use-layout-calendar-groups/use-layout-calendar-groups";
import { useLayoutCalendar } from "../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar";
import { toCalendarQuery } from "../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar.utilities";
import { useLayoutOpen } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutPaging } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useGroupLevels } from "../../../hooks/query-data/use-group-levels/use-group-levels";
import { LayoutGroupsError } from "../../layout-states/layout-groups-error/layout-groups-error";
import { toKeyedGroups } from "../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities";

import { LayoutCalendarMonth } from "./components/layout-calendar-month/layout-calendar-month";
import { LayoutCalendarWeek } from "./components/layout-calendar-week/layout-calendar-week";
import {
  CalendarGroupsContext,
  NO_FACETS,
  NO_GROUPING,
} from "./layout-calendar.constants";

import type { CalendarLayoutProperties } from "./layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The calendar's events and layout, and its class name.
 */
export interface LayoutCalendarProperties extends CalendarLayoutProperties {
  className?: string;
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
    events,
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
    spanning,
    timeZone,
  } = properties;

  // 🪝 Hooks
  // The levels are read here, at the top, so the stack of a read stays shallow beneath the calendar.
  const open = useLayoutOpen(layout === "month");
  const query = toCalendarQuery({ anchor, filter, grouping, layout, sort });
  const levels = useGroupLevels(query, open.read, open.prune);
  useLayoutPaging({ ...levels, open: open.read });
  const { value: shared } = useLayoutCalendarGroups({
    colorOf,
    dispatch: open.dispatch,
    expanded: open.state.expanded,
    facets,
    groupColors,
    grouping,
    groups: levels.groups,
  });
  const { fields, groups } = shared;
  // The week and day read no groups: theirs are made from the events they draw.
  const drawn = useMemo(
    () =>
      layout === "month"
        ? (groups ?? [])
        : toKeyedGroups(events, {
            colorOf: undefined,
            colors: undefined,
            fields,
            grouping,
          }),
    [events, fields, grouping, groups, layout],
  );
  useLayoutSync({
    levels: { ...levels, groups: drawn },
    onPageChange,
    open,
    query,
  });
  const calendar = useLayoutCalendar({
    ...properties,
    fields,
    opening: shared,
  });

  // 🏗 Setup

  // 💪 Handlers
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
        onRetry={levels.retry}
        subject="calendar"
      />
      <CalendarGroupsContext value={shared}>
        {layout === "month" ? (
          <LayoutCalendarMonth
            anchor={anchor}
            calendar={calendar}
            groupColors={groupColors}
            mode={properties.allDayMode}
            onDateChange={onDateChange}
            onNavigationChange={onNavigationChange}
            onOpenDay={onOpenDay}
            spanning={spanning}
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
