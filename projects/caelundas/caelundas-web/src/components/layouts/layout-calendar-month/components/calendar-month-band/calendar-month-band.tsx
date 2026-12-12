import { use, useMemo } from "react";

import { useCalendarGroups } from "../../../../../hooks/query-data/use-calendar-groups/use-calendar-groups";
import { CellGroupOrderingContext } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";
import { CalendarOpenGroups } from "../../../../querying/query-bar/components/query-data/components/data-groups/components/calendar-open-groups/calendar-open-groups";
import { CalendarAllDayControl } from "../../../layout-calendar-week/components/calendar-all-day/calendar-all-day-control";
import { CalendarAllDayIcons } from "../../../layout-calendar-week/components/calendar-all-day/calendar-all-day-icons";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { AllDayMode } from "../../../layout-calendar-week/components/calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The events through a month or week, and how to group them. */
export interface CalendarMonthBandProperties {
  className?: string;
  /**
   * The span's first day as `YYYY-MM-DD`, which its events are listed under.
   */
  day: string;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * Whether the bar spans the month or a week.
   */
  kind: "month" | "week";
  /**
   * What the bar's button says and the bar is named: the month, or the week's number.
   */
  label: string;
  /**
   * The state every bar, and the all-day row, shares.
   */
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  /**
   * Sets every bar of the month to a state, from the button's menu.
   */
  onSetAll?: ((mode: AllDayMode) => void) | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * A bar of the groups of events running through every day of its span, with the shared state button.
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
    kind,
    label,
    mode,
    onModeChange,
    onSetAll,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { groupCalendarEvents } = useCalendarGroups();
  const { aggregates, isSorted, roots } = use(CellGroupOrderingContext);
  const groups = useMemo(
    () =>
      groupCalendarEvents(events, {
        aggregates,
        colors: groupColors,
        grouping,
        isSorted,
        roots,
      }),
    [
      aggregates,
      events,
      groupColors,
      grouping,
      isSorted,
      roots,
      groupCalendarEvents,
    ],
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
      className={`flex shrink-0 gap-2 border-b p-1 ${className ?? ""}`}
      data-mode={mode}
      data-testid={`calendar-all-${kind}-bar`}
      role="row"
    >
      <CalendarAllDayControl
        className="w-24 shrink-0"
        label={label}
        mode={mode}
        onModeChange={onModeChange}
        onSetAll={onSetAll}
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
