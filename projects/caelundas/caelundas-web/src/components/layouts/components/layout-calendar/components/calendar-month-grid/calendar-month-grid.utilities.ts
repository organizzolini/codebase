import { toPlace } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { formatCalendarDate } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type { EventSpanInput } from "../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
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
 * Whether the groups read counted every span wanted: another layout's tree may still be on screen.
 */
export function isCounted(
  counted: readonly EventSpanInput[] | undefined,
  wanted: readonly EventSpanInput[],
): boolean {
  return wanted.every((span) => findSpanIndex(counted, span) !== -1);
}

/**
 * What a month or week bar draws of the loaded groups: the events through its span, less those another bar draws.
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
 * What a day cell draws of the loaded groups: each day's counted events, less those the bars above it draw.
 */
export function toCellView(
  day: string,
  view: Readonly<DayGroupsView>,
): PlacedGroupsView {
  const { colorOf, colors, expanded, failed, timeZone } = view;
  const { month, spans, week } = view;
  // The week's bar leaves the month's events to the month's, which holds those of an outside day too.
  const both = toSpanOfBoth(week, month);
  const withMonth = toSpanOfBoth({ first: day, last: day }, month);

  return {
    colorOf,
    colors,
    countOf: (group) =>
      countOnDay(group, day) -
      (countSpan(group, spans, week) - countSpan(group, spans, both)) -
      countSpan(group, spans, withMonth),
    expanded,
    failed,
    holds: (event) =>
      isOnDay(event, day, timeZone) &&
      !isThrough(event, week, timeZone) &&
      !isThrough(event, month, timeZone),
    place: day,
  };
}

/**
 * Every span the month's bars and cells count, each once: the month, its weeks, and both with the month.
 */
export function toMonthSpans(grid: Readonly<MonthGrid>): EventSpanInput[] {
  const month = { first: grid.firstDay, last: grid.lastDay };
  const wanted: EventSpanInput[] = [month];

  for (const days of grid.weeks) {
    const week = toWeekSpan(days);

    wanted.push(week, toSpanOfBoth(week, month));

    for (const day of days) {
      wanted.push(toSpanOfBoth({ first: day, last: day }, month));
    }
  }

  return [
    ...new Map(
      wanted.map((span) => [`${span.first}:${span.last}`, span]),
    ).values(),
  ];
}

/**
 * The span from the earlier first day to the later last: what runs through both spans runs through it.
 */
export function toSpanOfBoth(
  one: Readonly<EventSpanInput>,
  other: Readonly<EventSpanInput>,
): EventSpanInput {
  // Days written `YYYY-MM-DD` sort as text.
  const [first = ""] = [one.first, other.first].toSorted();
  const [last = ""] = [one.last, other.last].toSorted().toReversed();

  return { first, last };
}

/**
 * The span of a week's days, Sunday to Saturday.
 */
export function toWeekSpan(days: readonly string[]): EventSpanInput {
  return { first: days[0] ?? "", last: days.at(-1) ?? "" };
}

// 🔏 Private Functions

/**
 * How many events a group has on a day, none when the API counted no days for it.
 */
function countOnDay(group: LoadedGroup, day: string): number {
  // A loop rather than `find` keeps the call stack shallow.
  for (const counted of group.dayCounts ?? []) {
    if (counted.day === day) {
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
  spans: readonly EventSpanInput[] | undefined,
  span: Readonly<EventSpanInput>,
): number {
  return group.spanCounts?.[findSpanIndex(spans, span)] ?? 0;
}

/**
 * Where a span is among those counted, or -1.
 */
function findSpanIndex(
  spans: readonly EventSpanInput[] | undefined,
  { first, last }: Readonly<EventSpanInput>,
): number {
  return (
    spans?.findIndex((span) => span.first === first && span.last === last) ?? -1
  );
}

/**
 * Whether an event is on a day, as the day is in the zone.
 */
function isOnDay(
  event: CalendarEventRecord,
  day: string,
  timeZone: string,
): boolean {
  return (
    formatCalendarDate(event.start, timeZone) <= day &&
    day <= formatCalendarDate(event.end, timeZone)
  );
}

/**
 * Whether an event runs through a span, as the API counts it: one ending at a midnight is last on the day before.
 */
function isThrough(
  event: CalendarEventRecord,
  span: Readonly<EventSpanInput>,
  timeZone: string,
): boolean {
  const lastInstant = new Date(
    Math.max(event.start.getTime(), event.end.getTime() - 1),
  );

  return (
    formatCalendarDate(event.start, timeZone) <= span.first &&
    formatCalendarDate(lastInstant, timeZone) >= span.last
  );
}
