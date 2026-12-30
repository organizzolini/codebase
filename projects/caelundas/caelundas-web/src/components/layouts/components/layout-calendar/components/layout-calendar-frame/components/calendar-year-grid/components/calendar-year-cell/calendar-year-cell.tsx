import { use, useMemo } from "react";

import { CalendarGroupsContext } from "../../../../../../layout-calendar.constants";
import { useGridViews } from "../../../../../calendar-month-grid/hooks/use-grid-views/use-grid-views";
import { CalendarOpenGroups } from "../../../../../calendar-open-groups/calendar-open-groups";
import { usePlacedGroups } from "../../../../../calendar-open-groups/hooks/use-placed-groups/use-placed-groups";
import { TimeLabel } from "../../../../../time-label/time-label";
import {
  DAY_PILL_CLASS_NAME,
  MONTH_CELL_CLASS_NAME,
} from "../../../layout-calendar-month/layout-calendar-month.constants";

import type { EventSpan } from "../../../../../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../../../../time-label/time-label.types";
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
 * Renders a month of the year: its name, which opens it, over all its groups, which open in place and scroll.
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
  const {
    colorOf,
    expanded,
    failed,
    groups: loaded,
    spans,
  } = use(CalendarGroupsContext);
  const { toCellView } = useGridViews();
  const { toPlacedGroups } = usePlacedGroups();
  const groups = useMemo(
    () =>
      toPlacedGroups(
        loaded ?? [],
        toCellView(month, {
          colorOf,
          colors: groupColors,
          expanded,
          failed,
          leftOut: quarter,
          spans,
          timeZone,
        }),
      ),
    [
      colorOf,
      expanded,
      failed,
      groupColors,
      loaded,
      month,
      quarter,
      spans,
      timeZone,
      toCellView,
      toPlacedGroups,
    ],
  );

  // 🏗 Setup
  const firstDay = `${month}-01`;
  const title = new Date(firstDay).toLocaleDateString("en-US", {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  });
  const name = (
    <span
      className={`${DAY_PILL_CLASS_NAME} ${isCurrent ? "bg-primary text-primary-foreground border-transparent" : ""}`}
    >
      {title.replace(/ \d+$/u, "")}
    </span>
  );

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
      <div className="flex justify-end">
        {onOpenDay === undefined ? (
          name
        ) : (
          <TimeLabel
            day={firstDay}
            level="year"
            label={`Open ${title}`}
            opener={onOpenDay}
          >
            {name}
          </TimeLabel>
        )}
      </div>
      <CalendarOpenGroups
        groups={groups}
        place={month}
        timeZone={timeZone}
      />
    </div>
  );
}
