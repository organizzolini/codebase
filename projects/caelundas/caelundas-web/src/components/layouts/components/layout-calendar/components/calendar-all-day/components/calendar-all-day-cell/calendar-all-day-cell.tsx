import { PENDING_GROUP_COUNT } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.constants";
import { LayoutGroupPlaceholder } from "../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { CalendarOpenGroups } from "../../../calendar-open-groups/calendar-open-groups";
import { CalendarAllDayIcons } from "../calendar-all-day-icons/calendar-all-day-icons";

import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { AllDayMode } from "../../calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A bar's or column's groups, and how much to show.
 */
export interface CalendarAllDayCellProperties {
  className?: string;
  /**
   * Null while they are still to be read.
   */
  groups: EventGroupNode[] | null;
  mode: AllDayMode;
  /**
   * Where the groups open, as `toPlace` names it.
   */
  place: string;
  timeZone: string;
}

// 🧩 Component

/**
 * Draws a place's groups as Icon pills, Name pills or open Cards, and placeholders until they are read.
 */
export function CalendarAllDayCell(
  properties: Readonly<CalendarAllDayCellProperties>,
): ReactNode {
  const { className, groups, mode, place, timeZone } = properties;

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
      ) : mode === "contracted" ? (
        <CalendarAllDayIcons
          groups={groups}
          place={place}
          timeZone={timeZone}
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
