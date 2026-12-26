import { DAY_MILLISECONDS } from "../../../../../calendar-frame/events-api.constants";
import { readCalendarEvents } from "../../../../../calendar-frame/events-api.utilities";
import {
  listClauses,
  toCalendarEventsInput,
} from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import { toEventDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { DATE_FIELD } from "../../../../../query-bar/query-string.constants";

import type {
  CalendarEventRecord,
  EventsReadQuery,
} from "../../../../../calendar-frame/events-api.types";
import type { QueryFilterNode } from "@codebase/presentation";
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
  paging: Readonly<{ signal?: AbortSignal | undefined; size: number }>,
): Promise<CalendarEventRecord[]> {
  const { signal, size } = paging;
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
          pagination: { page, size },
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
  filter: null | QueryFilterNode | undefined,
  weeks: readonly (readonly [string, string])[],
): QueryFilterNode {
  const spans: QueryFilterNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [first, last] of weeks) {
    // One day is one rule, which the request's node cap counts.
    spans.push(
      first === last
        ? toDayRule(first)
        : { and: [toDayRule(first), toDayRule(last)] },
    );
  }

  return { and: [...listClauses(filter), { or: spans }] };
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
function toDayRule(day: string): QueryFilterNode {
  return {
    condition: { field: DATE_FIELD, operator: "BETWEEN", values: [day, day] },
  };
}

/**
 * The rules an event meets by starting on a day of `days`, or ending on one through the day after its last.
 */
function toEdgeRules(days: readonly [string, string]): QueryFilterNode[] {
  const firstMs = Date.parse(`${days[0]}T00:00:00Z`);
  const lastMs = Date.parse(`${days[1]}T00:00:00Z`);
  const starts: string[] = [];
  const ends: string[] = [];

  // Loops rather than a mapping callback keep the call stacks shallow.
  for (let at = firstMs; at <= lastMs; at += DAY_MILLISECONDS) {
    starts.push(`day-${new Date(at).toISOString().slice(0, 10)}`);
  }

  for (
    let at = firstMs;
    at <= lastMs + DAY_MILLISECONDS;
    at += DAY_MILLISECONDS
  ) {
    ends.push(`end-day-${new Date(at).toISOString().slice(0, 10)}`);
  }

  return [
    { condition: { field: "day", operator: "IS", values: starts } },
    { condition: { field: "end-day", operator: "IS", values: ends } },
  ];
}

/**
 * The query's filter with the time keys of an edges read ANDed in, beside the filter the link holds.
 */
function withEdgeFilter(query: EventsReadQuery): QueryFilterNode {
  return {
    and: [{ or: toEdgeRules(query.days) }, ...listClauses(query.filter)],
  };
}
