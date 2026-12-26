import { toPlace } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { toSpanningFilter } from "../../../../hooks/use-layout-calendar/calendar-events.utilities";

import { BAR_MONTHS, PLACE_MONTHS } from "./calendar-year-grid.constants";

import type {
  EventFilterGroupInput,
  EventSpan,
} from "../../../../../../../calendar-frame/events-api.types";
import type { GroupLevelsQuery } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type {
  YearGrid,
  YearHalf,
  YearPeriod,
  YearQuarter,
} from "./calendar-year-grid.types";

// 🌎 Public Functions

/**
 * The year around a day: two halves of two quarters of three months.
 */
export function getYearGrid(anchor: Date): YearGrid {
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

/**
 * The counts of the spans holding every month of a place, a bar's own included, in the order asked: widest first.
 */
export function listHoldingCounts(
  place: string,
  counts: readonly number[],
  spans: readonly EventSpan[] = [],
): number[] {
  const months = PLACE_MONTHS[place.charAt(0)] ?? 1;
  const start = place.replace(/^[hqy]/u, "").slice(0, "YYYY-MM".length);
  const month = Number(start.slice("YYYY-".length)) + months - 1;
  const end = `${start.slice(0, "YYYY-".length)}${String(month).padStart(2, "0")}`;
  const held: number[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [index, { first, last }] of spans.entries()) {
    if (
      first.slice(0, end.length) <= start &&
      end <= last.slice(0, end.length)
    ) {
      held.push(counts[index] ?? 0);
    }
  }

  return held;
}

/**
 * Every period of the year that has a bar, top to bottom.
 */
export function listYearPeriods(grid: Readonly<YearGrid>): YearPeriod[] {
  const periods: YearPeriod[] = [grid];

  for (const half of grid.halves) {
    periods.push(half, ...half.quarters);
  }

  return periods;
}

/**
 * What a group open in one place of the year reads by: a month's days, or a bar's span; nothing when open everywhere.
 */
export function toPlacedRead(
  place: string,
  filter: EventFilterGroupInput | null | undefined,
): Partial<Pick<GroupLevelsQuery, "days" | "filter">> {
  if (place === "") {
    return {};
  }

  const months = PLACE_MONTHS[place.charAt(0)];

  if (months === undefined) {
    const { first, last } = toMonthsSpan(place, 1);

    return { days: [first, last], filter: filter ?? null };
  }

  const { first, last } = toMonthsSpan(
    place.slice(1, "yYYYY-MM".length),
    months,
  );

  return {
    days: [first, last],
    filter: toSpanningFilter(filter, [[first, last]]),
  };
}

/**
 * Every span the year's bars count, top to bottom.
 */
export function toYearSpans(anchor: Date): EventSpan[] {
  const spans: EventSpan[] = [];
  const year = String(anchor.getUTCFullYear());

  // A loop over constants rather than the grid itself keeps the call stacks shallow.
  for (const [month, count] of BAR_MONTHS) {
    spans.push(toMonthsSpan(`${year}-${month}`, count));
  }

  return spans;
}

// 🔏 Private Functions

/**
 * The first and last day of some months from a `YYYY-MM` one.
 */
function toMonthsSpan(month: string, count: number): EventSpan {
  const first = `${month}-01`;
  const next = new Date(first);

  // The day before the month after the last.
  next.setUTCMonth(next.getUTCMonth() + count, 0);

  return { first, last: next.toISOString().slice(0, first.length) };
}
