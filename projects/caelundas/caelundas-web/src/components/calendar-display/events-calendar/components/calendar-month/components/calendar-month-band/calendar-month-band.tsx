import { use, useMemo } from "react";

import { CalendarAllDayControl } from "../../../calendar-grid/components/calendar-all-day/calendar-all-day-control";
import { CalendarAllDayIcons } from "../../../calendar-grid/components/calendar-all-day/calendar-all-day-icons";
import { CalendarOpenGroups } from "../../../calendar-group-chip/components/calendar-open-groups/calendar-open-groups";
import { CalendarGroupSortContext } from "../../../calendar-groups/calendar-groups.constants";
import { groupCalendarEvents } from "../../../calendar-groups/calendar-groups.utilities";

import type { EventGrouping } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { AllDayMode } from "../../../calendar-grid/components/calendar-all-day/calendar-all-day.types";
import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events running through the month or a week, and how to group them.
 */
export interface CalendarMonthBandProperties {
  className?: string;
  /**
   * The span's first day as `YYYY-MM-DD`, which its events are listed under.
   */
  day: string;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: EventGrouping;
  /**
   * What the bar's button says and the bar is named, "All month" or "All week".
   */
  label: string;
  /**
   * The state every bar, and the all-day row, shares.
   */
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  timeZone: string;
}

// 🧩 Component

/**
 * A bar of the month's groups of the events running through every day of the span it is above, the month or a week, with the one button that sets the state every bar shares; none when none do.
 */
export function CalendarMonthBand(
  properties: Readonly<CalendarMonthBandProperties>,
): ReactNode {
  const {
    className,
    day,
    events,
    groupColors,
    grouping,
    label,
    mode,
    onModeChange,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { ranks, roots, sorts } = use(CalendarGroupSortContext);
  const groups = useMemo(
    () =>
      groupCalendarEvents(events, {
        colors: groupColors,
        grouping,
        ranks,
        roots,
        sorts,
      }),
    [events, groupColors, grouping, ranks, roots, sorts],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (groups.length === 0) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      aria-label={label}
      className={`flex gap-2 border-b p-1 ${className ?? ""}`}
      data-mode={mode}
      data-testid={`calendar-${label.toLowerCase().replace(" ", "-")}-bar`}
      role="row"
    >
      <CalendarAllDayControl
        className="w-24 shrink-0"
        label={label}
        mode={mode}
        onModeChange={onModeChange}
      />
      <div className="max-h-[30vh] min-w-0 flex-1 overflow-y-auto">
        {mode === "contracted" ? (
          <CalendarAllDayIcons
            day={day}
            groupColors={groupColors}
            grouping={grouping}
            groups={groups}
            timeZone={timeZone}
          />
        ) : (
          <CalendarOpenGroups
            key={mode}
            allOpen={mode === "expanded"}
            day={day}
            groupColors={groupColors}
            grouping={grouping}
            groups={groups}
            showTime={false}
            timeZone={timeZone}
          />
        )}
      </div>
    </div>
  );
}
