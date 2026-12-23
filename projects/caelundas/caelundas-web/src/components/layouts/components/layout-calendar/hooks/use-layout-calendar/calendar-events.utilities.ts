import { DAY_MILLISECONDS } from "../../../../../calendar-frame/events-api.constants";
import { readCalendarEvents } from "../../../../../calendar-frame/events-api.utilities";
import { toCalendarEventsInput } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import { toEventDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { DERIVED_FIELD_IDS } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";

import type {
  CalendarEventRecord,
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventsReadQuery,
} from "../../../../../calendar-frame/events-api.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Keeps the events starting on one of `days`, or last on one: a midnight ending is last on the day before.
 */
export function keepEdgeEvents(
  events: readonly CalendarEventRecord[],
  days: readonly [string, string],
): CalendarEventRecord[] {
  const kept: CalendarEventRecord[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const event of events) {
    const [startDay, lastDay] = toEventDays(event, event.timezone);

    if (isInDays(startDay, days) || isInDays(lastDay, days)) {
      kept.push(event);
    }
  }

  return kept;
}

/**
 * Reads every page of a query's events, flat; rejects, sending no more requests, once the signal is aborted.
 */
export async function readEveryEvent(
  client: QueryClient,
  query: EventsReadQuery,
  paging: Readonly<{ limit: number; signal?: AbortSignal | undefined }>,
): Promise<CalendarEventRecord[]> {
  const { limit, signal } = paging;
  const events: CalendarEventRecord[] = [];
  const read = query.edgesOnly
    ? { ...query, filter: withEdgeFilter(query) }
    : query;
  let count = 1;

  for (let page = 1; page <= count; page += 1) {
    const [answer] = await readCalendarEvents(
      client,
      [
        toCalendarEventsInput({
          ...read,
          grouping: undefined,
          pagination: { limit, page },
        }),
      ],
      signal,
    );

    if (!answer?.eventPage) {
      throw new Error("Missing eventPage in calendarEvents response.");
    }

    events.push(...answer.eventPage.events);
    count = answer.eventPage.page.count;
  }

  return events;
}

/**
 * The filter narrowed to events through a whole week: those that overlap both its first and its last day.
 */
export function toSpanningFilter(
  filter: EventFilterGroupInput | null | undefined,
  weeks: readonly (readonly string[])[],
): EventFilterGroupInput {
  const spans: EventFilterGroupInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const week of weeks) {
    spans.push({
      combinator: "AND",
      rules: [toDayRule(week[0]), toDayRule(week.at(-1))],
    });
  }

  const spanning: EventFilterGroupInput = { combinator: "OR", groups: spans };

  // An OR cannot hold a group every event must meet, so it nests beside it.
  return filter?.combinator === "AND"
    ? { ...filter, groups: [...(filter.groups ?? []), spanning] }
    : {
        combinator: "AND",
        groups: [
          ...(filter === null || filter === undefined ? [] : [filter]),
          spanning,
        ],
      };
}

// 🔏 Private Functions

/**
 * Whether a `YYYY-MM-DD` day falls within `days`, both included.
 */
function isInDays(day: string, days: readonly [string, string]): boolean {
  return day >= days[0] && day <= days[1];
}

/**
 * The rule an event meets when it overlaps a day.
 */
function toDayRule(day = ""): EventFilterRuleInput {
  return {
    filterOperator: "BETWEEN",
    path: [DERIVED_FIELD_IDS.date],
    values: [day, day],
  };
}

/**
 * The time keys of the events starting on a day of `days`, or ending on one through the day after its last.
 */
function toEdgeKeys(days: readonly [string, string]): string[] {
  const firstMs = Date.parse(`${days[0]}T00:00:00Z`);
  const lastMs = Date.parse(`${days[1]}T00:00:00Z`);
  const keys: string[] = [];

  // Loops rather than a mapping callback keep the call stacks shallow.
  for (let at = firstMs; at <= lastMs; at += DAY_MILLISECONDS) {
    keys.push(
      `day_${new Date(at).toISOString().slice(0, 10).replaceAll("-", "_")}`,
    );
  }

  for (
    let at = firstMs;
    at <= lastMs + DAY_MILLISECONDS;
    at += DAY_MILLISECONDS
  ) {
    keys.push(
      `end_day_${new Date(at).toISOString().slice(0, 10).replaceAll("-", "_")}`,
    );
  }

  return keys;
}

/**
 * The query's filter with the time keys of an edges read ANDed in, beside the filter the link holds.
 */
function withEdgeFilter(query: EventsReadQuery): EventFilterGroupInput {
  const rule: EventFilterRuleInput = {
    filterOperator: "IS_ANY_OF",
    path: [],
    values: toEdgeKeys(query.days),
  };
  const filter = query.filter;

  if (filter === null || filter === undefined) {
    return { combinator: "AND", rules: [rule] };
  }

  if (filter.combinator === "AND") {
    return { ...filter, rules: [rule, ...(filter.rules ?? [])] };
  }

  return { combinator: "AND", groups: [filter], rules: [rule] };
}
