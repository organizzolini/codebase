import { useCallback } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { toMonthsSpan } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";

import type { UseOpenPlacesResult } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places.types";
import type {
  YearGrid,
  YearHalf,
  YearPeriod,
  YearQuarter,
} from "../../components/calendar-year-grid/calendar-year-grid.types";
import type { UseYearPeriodsResult } from "./use-year-periods.types";

// 🧩 Hook

/**
 * Gives the year as its halves, quarters and months, and every period with a bar.
 */
export function useYearPeriods(): UseYearPeriodsResult {
  // 🪝 Hooks
  const { toPlace } = useOpenPlaces();

  // 🏗 Setup
  const getYearGrid = useCallback(
    (anchor: Date): YearGrid => readYearGrid(anchor, toPlace),
    [toPlace],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getYearGrid, listYearPeriods };
}

// 🔏 Private Functions

/**
 * Every period of the year that has a bar, top to bottom.
 */
function listYearPeriods(grid: Readonly<YearGrid>): YearPeriod[] {
  const periods: YearPeriod[] = [grid];

  for (const half of grid.halves) {
    periods.push(half, ...half.quarters);
  }

  return periods;
}

/**
 * The year around a day: two halves of two quarters of three months.
 */
function readYearGrid(
  anchor: Date,
  toPlace: UseOpenPlacesResult["toPlace"],
): YearGrid {
  const year = String(anchor.getUTCFullYear());
  const halves: YearHalf[] = [];

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const half of [0, 1]) {
    const quarters: YearQuarter[] = [];

    for (const quarter of [half * 2, half * 2 + 1]) {
      const months: string[] = [];

      for (const month of [1, 2, 3]) {
        months.push(`${year}-${String(quarter * 3 + month).padStart(2, "0")}`);
      }

      const span = toMonthsSpan(months[0] ?? "", 3);

      quarters.push({
        label: `Q${String(quarter + 1)}`,
        months,
        place: toPlace("quarter", span.first),
        span,
      });
    }

    const span = toMonthsSpan(quarters[0]?.months[0] ?? "", 6);

    halves.push({
      label: `H${String(half + 1)}`,
      place: toPlace("half", span.first),
      quarters,
      span,
    });
  }

  const span = toMonthsSpan(`${year}-01`, 12);

  return { halves, label: year, place: toPlace("year", span.first), span };
}
