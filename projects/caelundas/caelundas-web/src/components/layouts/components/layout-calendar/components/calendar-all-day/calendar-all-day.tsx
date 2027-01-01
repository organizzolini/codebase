import { usePlaceOpening } from "../../hooks/use-place-opening/use-place-opening";
import { CalendarGridRow } from "../calendar-hour-grid/components/calendar-grid-row/calendar-grid-row";
import { CalendarGroupList } from "../calendar-open-groups/components/calendar-group-list/calendar-group-list";

import { ALL_DAY_NAME, ALL_WEEK_NAME } from "./calendar-all-day.constants";
import { CalendarAllDayCell } from "./components/calendar-all-day-cell/calendar-all-day-cell";
import { CalendarPeriodButton } from "./components/calendar-period-button/calendar-period-button";
import { useAllDay } from "./hooks/use-all-day/use-all-day";

import type { DrawnPlace } from "../../hooks/use-place-opening/use-place-opening.types";
import type { DayOpener } from "../../layout-calendar.types";
import type { CalendarGridPartProperties } from "../calendar-hour-grid/calendar-hour-grid.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days drawn, the weeks they are of, and where each is.
 */
export interface CalendarAllDayProperties extends CalendarGridPartProperties {
  className?: string;
  onOpenDay?: DayOpener | undefined;
  /**
   * The first and last day shown, which the rows' buttons open.
   */
  period: readonly [string, string];
  timeZone: string;
  /**
   * What runs through each whole week; none in the day's layout.
   */
  weeks: readonly DrawnPlace[];
}

// 🧩 Component

/**
 * Renders the all-day row under a row of what runs through the whole week, each beside its own button.
 */
export function CalendarAllDay(
  properties: Readonly<CalendarAllDayProperties>,
): ReactNode {
  const {
    className = "flex min-w-0 flex-col",
    days,
    geometry,
    getEdge,
    onOpenDay,
    period: [first, last],
    timeZone,
    weeks,
    window,
  } = properties;

  // 🪝 Hooks
  const { formatAllDayLabel, formatAllWeekLabel } = useAllDay();
  const shown = days.filter(({ day }) => day >= first && day <= last);
  const week = weeks[geometry.weeks.findIndex(({ id }) => id === first)];
  const allDays = usePlaceOpening(shown);
  const allWeek = usePlaceOpening(week === undefined ? [] : [week]);

  // 🏗 Setup
  const dates = shown.map(({ day }) => day);
  const target = {
    current: first === last ? "day" : "week",
    day: first,
    onOpenDay,
  } as const;
  // A neighbor's are in no day's cell, so its row shows before it is scrolled to.
  const hasWeekly =
    week?.groups === null || weeks.some(({ groups }) => groups?.length);
  const columns = days.flatMap((day) =>
    day.columns.map((column) => ({ column, day })),
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-busy={shown.some(({ groups }) => groups === null)}
      className={className}
      data-testid="calendar-all-day"
    >
      {hasWeekly ? (
        <CalendarGridRow
          className="flex max-h-[20vh] min-h-9 min-w-0 border-b"
          gutter={
            <CalendarPeriodButton
              className="w-full py-1.5"
              isOpen={allWeek.isOpen}
              label={formatAllWeekLabel(dates)}
              onToggle={allWeek.toggle}
              target={target}
            />
          }
          label={ALL_WEEK_NAME}
          spans={geometry.weeks}
          width={geometry.width}
          window={window}
        >
          {(index) => (
            <CalendarAllDayCell
              className="sticky start-0 max-h-[20vh] w-(--grid-width) max-w-full overflow-y-auto p-1"
              groups={weeks[index]?.groups ?? null}
              place={weeks[index]?.place ?? ""}
              timeZone={timeZone}
            />
          )}
        </CalendarGridRow>
      ) : null}
      <CalendarGridRow
        className="flex max-h-[30vh] min-h-9 min-w-0 border-b"
        gutter={
          <CalendarPeriodButton
            className="w-full py-1.5"
            isOpen={allDays.isOpen}
            label={formatAllDayLabel(dates)}
            onToggle={allDays.toggle}
            target={target}
          />
        }
        label={ALL_DAY_NAME}
        spans={geometry.columns}
        width={geometry.width}
        window={window}
      >
        {(index) => {
          const { column, day } = columns[index] ?? {};

          return column === undefined ? null : (
            <div
              className={`h-full max-h-[30vh] min-w-0 overflow-y-auto p-1 ${getEdge(column.isLast)}`}
              data-slot="event-calendar-all-day-cell"
            >
              {column.groups.length === 0 ? (
                <CalendarAllDayCell
                  className="contents"
                  groups={day?.groups ?? null}
                  place={day?.place ?? ""}
                  timeZone={timeZone}
                />
              ) : (
                <CalendarGroupList
                  events={column.events}
                  showTime={false}
                  timeZone={timeZone}
                />
              )}
            </div>
          );
        }}
      </CalendarGridRow>
    </div>
  );
}
