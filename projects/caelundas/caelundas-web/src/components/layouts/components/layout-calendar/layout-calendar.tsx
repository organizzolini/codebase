import { useMemo } from "react";

import { LayoutGroupsError } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupLevels } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels";
import { useLayoutOpen } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutPaging } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging";
import { useLayoutSync } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { createTagTree } from "../../event-group-keys.utilities";

import { LayoutCalendarFrame } from "./components/layout-calendar-frame/layout-calendar-frame";
import { useLayoutCalendarGroups } from "./hooks/use-layout-calendar-groups/use-layout-calendar-groups";
import { toKeyedGroups } from "./hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities";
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
    className,
    colorOf,
    events,
    facets = NO_FACETS,
    groupColors,
    grouping = NO_GROUPING,
    layout,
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
    failed: levels.failed,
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
        <LayoutCalendarFrame
          {...properties}
          className="contents"
          fields={fields}
          opening={shared}
          tags={tags}
        />
      </CalendarGroupsContext>
    </div>
  );
}
