import { use, useMemo } from "react";

import { toPlace } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-open-query/open-places.utilities";
import { toKeyedGroups } from "../../../../hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities";
import { usePlaceMode } from "../../../../hooks/use-place-mode/use-place-mode";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { CalendarAllDayControl } from "../../../calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";
import { CalendarAllDayIcons } from "../../../calendar-all-day/components/calendar-all-day-icons/calendar-all-day-icons";
import { CalendarOpenGroups } from "../../../calendar-all-day/components/calendar-open-groups/calendar-open-groups";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The events through a month or week, and how to group them. */
export interface CalendarMonthBandProperties {
  className?: string;
  /**
   * The span's first day as `YYYY-MM-DD`, which names the place its groups open in.
   */
  day: string;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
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
    kind,
    label,
    mode,
    onModeChange,
    onSetAll,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { colorOf, fields, grouping } = use(CalendarGroupsContext);
  const groups = useMemo(
    () =>
      toKeyedGroups(events, { colorOf, colors: groupColors, fields, grouping }),
    [colorOf, events, fields, groupColors, grouping],
  );
  const place = toPlace(kind, day);
  // A span nothing runs through draws no bar, so it has nothing to open.
  const { changeMode } = usePlaceMode({
    mode,
    onModeChange,
    places: groups.length === 0 ? [] : [place],
  });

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
      className={className}
      data-testid="calendar-month-band"
      style={{ display: "contents" }}
    >
      <div
        aria-label={label}
        className="flex shrink-0 gap-2 border-b p-1"
        data-mode={mode}
        data-testid={`calendar-all-${kind}-bar`}
        role="row"
      >
        <CalendarAllDayControl
          className="w-24 shrink-0"
          label={label}
          mode={mode}
          onModeChange={changeMode}
          onSetAll={onSetAll}
        />
        <div className="max-h-[30vh] min-w-0 flex-1 overflow-y-auto">
          {mode === "contracted" ? (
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
      </div>
    </div>
  );
}
