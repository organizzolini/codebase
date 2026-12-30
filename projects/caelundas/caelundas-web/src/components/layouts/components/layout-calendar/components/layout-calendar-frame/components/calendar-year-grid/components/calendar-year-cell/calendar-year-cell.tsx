import { usePlaceOpening } from "../../../../../../hooks/use-place-opening/use-place-opening";
import { CalendarAllDayControl } from "../../../../../calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";
import { useCellGroups } from "../../../../../calendar-month-grid/hooks/use-cell-groups/use-cell-groups";
import { CalendarOpenGroups } from "../../../../../calendar-open-groups/calendar-open-groups";
import { MONTH_CELL_CLASS_NAME } from "../../../layout-calendar-month/layout-calendar-month.constants";

import type { EventSpan } from "../../../../../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../../../../../layout-calendar.types";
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
   * The month as `YYYY-MM`, which also names the place its groups open in.
   */
  month: string;
  onOpenDay?: DayOpener | undefined;
  /**
   * The month's quarter, whose events through all of it its bar draws.
   */
  quarter: EventSpan;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders a month of the year: a button opening and closing its groups, over the groups, which open in place.
 */
export function CalendarYearCell(
  properties: Readonly<CalendarYearCellProperties>,
): ReactNode {
  const {
    className = MONTH_CELL_CLASS_NAME,
    groupColors,
    isCurrent,
    month,
    onOpenDay,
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
  const { isOpen, toggle } = usePlaceOpening([{ groups, place: month }]);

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
        isOpen={isOpen}
        label={title.replace(/ \d+$/u, "")}
        name={title}
        onToggle={toggle}
        opening={{ current: "year", day: firstDay, onOpenDay }}
      />
      <CalendarOpenGroups
        groups={groups}
        place={month}
        timeZone={timeZone}
      />
    </div>
  );
}
