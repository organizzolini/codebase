import { Fragment, useMemo } from "react";

import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { CalendarPeriodBand } from "../../../calendar-month-grid/components/calendar-period-band/calendar-period-band";
import { usePeriodBands } from "../../../calendar-month-grid/hooks/use-period-bands/use-period-bands";
import { useYearPeriods } from "../../hooks/use-year-periods/use-year-periods";
import { MONTH_CLASS_NAME } from "../layout-calendar-month/layout-calendar-month.constants";

import { CalendarYearCell } from "./components/calendar-year-cell/calendar-year-cell";

import type { DayOpener } from "../../../../layout-calendar.types";
import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
import type { CalendarPeriodBandProperties } from "../../../calendar-month-grid/components/calendar-period-band/calendar-period-band";
import type { YearPeriod } from "./calendar-year-grid.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The year to draw, and what colors its groups.
 */
export interface CalendarYearGridProperties {
  anchor: Date;
  /**
   * The root's classes; the month's own when absent.
   */
  className?: string;
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The state a bar starts in, until its own button sets it; the groups when absent.
   */
  mode?: AllDayMode | undefined;
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the year: its bar, then each half's over its quarters', each quarter's over its three months.
 */
export function CalendarYearGrid(
  properties: Readonly<CalendarYearGridProperties>,
): ReactNode {
  const {
    anchor,
    className = MONTH_CLASS_NAME,
    groupColors,
    mode = "grouped",
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { getYearGrid, listYearPeriods } = useYearPeriods();
  const grid = useMemo(() => getYearGrid(anchor), [anchor, getYearGrid]);
  const places = useMemo(
    () => listYearPeriods(grid).map(({ place }) => place),
    [grid, listYearPeriods],
  );
  const bars = usePeriodBands(mode, places);
  // The months start in Name whatever the link's state, which is the bars'.
  const months = usePeriodBands(
    "grouped",
    grid.halves.flatMap(({ quarters }) =>
      quarters.flatMap((quarter) => quarter.months),
    ),
  );

  // 🏗 Setup
  const today = formatCalendarDate(new Date(), timeZone);
  const setAll = (next: AllDayMode): void => {
    bars.setAll(next);
    months.setAll(next);
  };
  const toBand = (
    period: YearPeriod,
  ): Omit<CalendarPeriodBandProperties, "kind"> => ({
    groupColors,
    label: period.label,
    mode: bars.getBarMode(period.place),
    onModeChange: bars.setBarMode(period.place),
    onSetAll: setAll,
    opening: { current: "year", day: period.span.first, onOpenDay },
    span: period.span,
    timeZone,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={grid.label}
      className={className}
      data-testid="calendar-year-grid"
      role="grid"
    >
      <CalendarPeriodBand
        {...toBand(grid)}
        kind="year"
      />
      {grid.halves.map((half) => (
        <Fragment key={half.place}>
          <CalendarPeriodBand
            {...toBand(half)}
            kind="half"
            leftOut={grid.span}
          />
          {half.quarters.map((quarter) => (
            <Fragment key={quarter.place}>
              <CalendarPeriodBand
                {...toBand(quarter)}
                kind="quarter"
                leftOut={half.span}
              />
              <div
                className="grid min-h-40 flex-1 grid-cols-3 grid-rows-[minmax(0,1fr)] border-b last:border-b-0"
                data-slot="calendar-year-row"
                role="row"
              >
                {quarter.months.map((month) => (
                  <CalendarYearCell
                    key={month}
                    groupColors={groupColors}
                    isCurrent={today.startsWith(month)}
                    mode={months.getBarMode(month)}
                    month={month}
                    onModeChange={months.setBarMode(month)}
                    onOpenDay={onOpenDay}
                    onSetAll={setAll}
                    quarter={quarter.span}
                    timeZone={timeZone}
                  />
                ))}
              </div>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
