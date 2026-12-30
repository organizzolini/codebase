import { PENDING_GROUP_COUNT } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import { LayoutGroupPlaceholder } from "../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { CalendarOpenGroups } from "../../../calendar-open-groups/calendar-open-groups";

import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A bar's or column's groups, and where they open.
 */
export interface CalendarAllDayCellProperties {
  className?: string;
  /**
   * Null while they are still to be read.
   */
  groups: EventGroupNode[] | null;
  /**
   * Where the groups open, as `toPlace` names it.
   */
  place: string;
  timeZone: string;
}

// 🧩 Component

/**
 * Draws a place's groups, which open in place, and placeholders until they are read.
 */
export function CalendarAllDayCell(
  properties: Readonly<CalendarAllDayCellProperties>,
): ReactNode {
  const { className, groups, place, timeZone } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-all-day-cell"
    >
      {groups === null ? (
        <LayoutGroupPlaceholder
          className="flex min-w-0 flex-wrap gap-1"
          count={PENDING_GROUP_COUNT}
          shape="pill"
        />
      ) : (
        <CalendarOpenGroups
          groups={groups}
          place={place}
          showTime={false}
          timeZone={timeZone}
        />
      )}
    </div>
  );
}
