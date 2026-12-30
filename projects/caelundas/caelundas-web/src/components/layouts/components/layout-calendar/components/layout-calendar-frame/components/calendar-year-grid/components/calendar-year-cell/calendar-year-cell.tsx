import { usePlaceMode } from "../../../../../../hooks/use-place-mode/use-place-mode";
import { CalendarAllDayControl } from "../../../../../calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";
import { CalendarAllDayIcons } from "../../../../../calendar-all-day/components/calendar-all-day-icons/calendar-all-day-icons";
import { useCellGroups } from "../../../../../calendar-month-grid/hooks/use-cell-groups/use-cell-groups";
import { CalendarOpenGroups } from "../../../../../calendar-open-groups/calendar-open-groups";
import { MONTH_CELL_CLASS_NAME } from "../../../layout-calendar-month/layout-calendar-month.constants";

import type { EventSpan } from "../../../../../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../../../../../layout-calendar.types";
import type { AllDayMode } from "../../../../../calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One month of the year: its groups and whether it holds today.
 */
export interface CalendarYearCellProperties {
  className?: string;
  groupColors: ReadonlyMap<string, string> | undefined;
  isCurrent: boolean;
  /**
   * How much of its groups shows: icons, names, or open cards.
   */
  mode: AllDayMode;
  /**
   * The month as `YYYY-MM`, which also names the place its groups open in.
   */
  month: string;
  onModeChange: (mode: AllDayMode) => void;
  onOpenDay?: DayOpener | undefined;
  /**
   * Sets every bar and month to a state, from the button's menu.
   */
  onSetAll?: ((mode: AllDayMode) => void) | undefined;
  /**
   * The month's quarter, whose events through all of it its bar draws.
   */
  quarter: EventSpan;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders a month of the year: its name, a button stepping how its groups show, over all of them, which open in place and scroll.
 */
export function CalendarYearCell(
  properties: Readonly<CalendarYearCellProperties>,
): ReactNode {
  const {
    className = MONTH_CELL_CLASS_NAME,
    groupColors,
    isCurrent,
    mode,
    month,
    onModeChange,
    onOpenDay,
    onSetAll,
    quarter,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { groups } = useCellGroups({
    groupColors,
    leftOut: quarter,
    period: month,
    timeZone,
  });
  const { changeMode } = usePlaceMode({
    mode,
    onModeChange,
    places: groups.length === 0 ? [] : [month],
  });

  // 🏗 Setup
  const firstDay = `${month}-01`;
  const title = new Date(firstDay).toLocaleDateString("en-US", {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-month={month}
      data-testid="calendar-year-cell"
      data-today={isCurrent || undefined}
      role="gridcell"
    >
      <CalendarAllDayControl
        className="max-w-full self-end"
        isCurrent={isCurrent}
        label={title.replace(/ \d+$/u, "")}
        mode={mode}
        name={title}
        onModeChange={changeMode}
        onSetAll={onSetAll}
        opening={{ current: "year", day: firstDay, onOpenDay }}
      />
      {mode === "contracted" ? (
        <CalendarAllDayIcons
          groups={groups}
          place={month}
          timeZone={timeZone}
        />
      ) : (
        <CalendarOpenGroups
          groups={groups}
          place={month}
          timeZone={timeZone}
        />
      )}
    </div>
  );
}
