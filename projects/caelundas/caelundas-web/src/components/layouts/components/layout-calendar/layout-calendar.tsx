import { useMemo } from "react";

import { LayoutGroupsError } from "../../../layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupLevels } from "../../../layout-groups-provider/hooks/use-group-levels/use-group-levels";
import { useLayoutOpen } from "../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutPaging } from "../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging";
import { useLayoutSync } from "../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { createTagTree } from "../../../query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities";

import { LayoutCalendarMonth } from "./components/layout-calendar-month/layout-calendar-month";
import { LayoutCalendarWeek } from "./components/layout-calendar-week/layout-calendar-week";
import { useLayoutCalendarGroups } from "./hooks/use-layout-calendar-groups/use-layout-calendar-groups";
import { toKeyedGroups } from "./hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities";
import { useLayoutCalendar } from "./hooks/use-layout-calendar/use-layout-calendar";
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
 * Renders the month, week or day in the vendored event calendar; its cells draw the loader's groups as pills.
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
    groupColors,
    grouping = NO_GROUPING,
    layout,
    onDateChange,
    onNavigationChange,
    onOpenDay,
    spanning,
    timeZone,
    tree,
  } = properties;

  // 🪝 Hooks
  // The loader read the tree; only the levels a group opens are read here, at the top, so the stack of a read stays shallow beneath the calendar.
  const open = useLayoutOpen(layout === "month");
  const levels = useGroupLevels(tree, open.read, open.prune);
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
  const tags = useMemo(() => createTagTree(fields), [fields]);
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
    open,
    query: tree?.query,
  });
  const calendar = useLayoutCalendar({
    ...properties,
    fields,
    opening: shared,
    tags,
  });

  // 🏗 Setup

  // 💪 Handlers
  // ♻️ Lifecycle

  // 🏁 Early Returns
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
