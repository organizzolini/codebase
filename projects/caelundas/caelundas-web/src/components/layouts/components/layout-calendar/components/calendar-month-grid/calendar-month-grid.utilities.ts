import { toPlace } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { formatCalendarDate } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type {
  CalendarEventRecord,
  EventSpan,
  LoadedGroup,
} from "../../../../../calendar-frame/events-api.types";
import type {
  BandGroupsView,
  DayGroupsView,
} from "../../layout-calendar.types";
import type { PlacedGroupsView } from "../calendar-open-groups/calendar-open-groups.types";
import type { MonthGrid } from "../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.types";

// 🌎 Public Functions

/**
 * Where a span is among those counted, or -1.
 */
export function findSpanIndex(
  spans: readonly EventSpan[] | undefined,
  { first, last }: Readonly<EventSpan>,
): number {
  return (
    spans?.findIndex((span) => span.first === first && span.last === last) ?? -1
  );
}

/**
 * Whether the groups read counted every span wanted: another layout's tree may still be on screen.
 */
export function isCounted(
  counted: readonly EventSpan[] | undefined,
  wanted: readonly EventSpan[],
): boolean {
  return wanted.every((span) => findSpanIndex(counted, span) !== -1);
}

/**
 * What a bar draws of the loaded groups: the events through its span, less those another bar draws.
 */
export function toBandView(view: Readonly<BandGroupsView>): PlacedGroupsView {
  const { colorOf, colors, expanded, failed, timeZone } = view;
  const { kind, leftOut, span, spans } = view;

  return {
    colorOf,
    colors,
    countOf: (group) =>
      countSpan(group, spans, span) -
      (leftOut === undefined ? 0 : countSpan(group, spans, leftOut)),
    expanded,
    failed,
    holds: (event) =>
      isThrough(event, span, timeZone) &&
      (leftOut === undefined || !isThrough(event, leftOut, timeZone)),
    place: toPlace(kind, span.first),
  };
}

/**
 * What a cell, a day or a year's month, draws of the loaded groups: its counted events, less the bars'.
 */
export function toCellView(
  period: string,
  view: Readonly<DayGroupsView>,
): PlacedGroupsView {
  const { colorOf, colors, expanded, failed, leftOut, spans, timeZone } = view;

  return {
    colorOf,
    colors,
    // What runs through a wider bar runs through the nearest, so its count holds every bar's.
    countOf: (group) =>
      countInPeriod(group, period) - countSpan(group, spans, leftOut),
    expanded,
    failed,
    holds: (event) =>
      isOnDay(event, period, timeZone) && !isThrough(event, leftOut, timeZone),
    place: period,
  };
}

/**
 * The span of the whole grid, its first cell to its last: what the month's bar draws.
 */
export function toGridSpan(grid: Readonly<MonthGrid>): EventSpan {
  return {
    first: grid.weeks[0]?.[0] ?? "",
    last: grid.weeks.at(-1)?.at(-1) ?? "",
  };
}

/**
 * Every span the month's bars count: the grid and its weeks.
 */
export function toMonthSpans(grid: Readonly<MonthGrid>): EventSpan[] {
  const spans = [toGridSpan(grid)];

  // A loop rather than a mapping callback keeps the call stack shallow.
  for (const days of grid.weeks) {
    spans.push(toWeekSpan(days));
  }

  return spans;
}

/**
 * The span of a week's days, Sunday to Saturday.
 */
export function toWeekSpan(days: readonly string[]): EventSpan {
  return { first: days[0] ?? "", last: days.at(-1) ?? "" };
}

// 🔏 Private Functions

/**
 * How many events a group has on a day or in a month, none when the API did not count them.
 */
function countInPeriod(group: LoadedGroup, period: string): number {
  // A loop rather than `find` keeps the call stack shallow.
  for (const counted of group.periodCounts ?? []) {
    if (counted.period === period) {
      return counted.count;
    }
  }

  return 0;
}

/**
 * How many events of a group run through a span, none when the API was not asked for it.
 */
function countSpan(
  group: LoadedGroup,
  spans: readonly EventSpan[] | undefined,
  span: Readonly<EventSpan>,
): number {
  return group.spanCounts?.[findSpanIndex(spans, span)] ?? 0;
}

/**
 * Whether an event is on a day, `2026-03-15`, or in a month, `2026-03`, as the zone has it.
 */
function isOnDay(
  event: CalendarEventRecord,
  day: string,
  timeZone: string,
): boolean {
  return (
    formatCalendarDate(event.start, timeZone).slice(0, day.length) <= day &&
    day <= formatCalendarDate(event.end, timeZone).slice(0, day.length)
  );
}

/**
 * Whether an event runs through a span, as the API counts it.
 */
function isThrough(
  event: CalendarEventRecord,
  span: Readonly<EventSpan>,
  timeZone: string,
): boolean {
  // The days `isOnDay` reads: the API counts an event ending at a midnight on that day.
  return (
    formatCalendarDate(event.start, timeZone) <= span.first &&
    formatCalendarDate(event.end, timeZone) >= span.last
  );
}
