import { DATE_FIELD } from "@codebase/presentation";

import {
  readCalendarEvents,
  readShared,
} from "../../../../../calendar-frame/events-api.utilities";
import { toCalendarEventsInput } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import { WEEK_DAYS } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import {
  addCalendarDays,
  toEventDays,
  toSunday,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../layout-sections/calendar-reads.constants";

import type {
  CalendarEventRecord,
  CalendarEventsCall,
  EventsReadQuery,
  ReadOptions,
} from "../../../../../calendar-frame/events-api.types";
import type { QueryFilterNode } from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads every page of a query's events, flat, those after the first side by side; rejects, reading no more, once the signal is aborted.
 */
export async function readEveryEvent(
  client: QueryClient,
  query: EventsReadQuery,
  paging: Readonly<{ signal?: AbortSignal | undefined; size: number }>,
): Promise<CalendarEventRecord[]> {
  const { signal, size } = paging;
  const flat = { ...query, grouping: undefined };
  const [first] = await readCalendarEvents(
    client,
    [toCalendarEventsInput({ ...flat, pagination: { page: 1, size } })],
    signal,
  );
  const rest: CalendarEventsCall[] = [];

  for (let page = 2; page <= (first?.eventPage?.page.count ?? 1); page += 1) {
    rest.push(toCalendarEventsInput({ ...flat, pagination: { page, size } }));
  }

  const events: CalendarEventRecord[] = [];

  for (const answer of [
    first,
    ...(await readCalendarEvents(client, rest, signal)),
  ]) {
    if (!answer?.eventPage) {
      throw new Error("Missing eventPage in calendarEvents response.");
    }

    events.push(...answer.eventPage.events);
  }

  return events;
}

/**
 * Reads the events on a week's or day's days, from its whole week's read, which its layout shares.
 */
export async function readHourEvents(
  client: QueryClient,
  { days, filter, sort }: EventsReadQuery,
  signal?: AbortSignal,
): Promise<CalendarEventRecord[]> {
  const sunday = toSunday(days[0]);
  const week = weekEventsOptions(client, { filter, sort, sunday });
  const shown: CalendarEventRecord[] = [];

  // A loop rather than a filtering callback keeps the call stacks shallow.
  for (const event of await readShared(client, week, signal)) {
    const [startDay, lastDay] = toEventDays(event, event.timezone);

    if (startDay <= days[1] && lastDay >= days[0]) shown.push(event);
  }

  return shown;
}

/**
 * The filter an event meets by running through one of the spans: it overlaps both its first and its last day.
 */
export function toSpanningFilter(
  spans: readonly (readonly [string, string])[],
): QueryFilterNode {
  const through: QueryFilterNode[] = [];

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const ends of spans) {
    const rules: QueryFilterNode[] = [];

    // One day is one rule, which the request's node cap counts.
    for (const day of new Set(ends)) {
      rules.push({
        condition: {
          field: DATE_FIELD,
          operator: "BETWEEN",
          values: [day, day],
        },
      });
    }

    through.push(...(rules.length === 1 ? rules : [{ and: rules }]));
  }

  return { or: through };
}

/**
 * Every event on a week's days, kept by its Sunday, so moving between weeks reads only the new one.
 */
export function weekEventsOptions(
  client: QueryClient,
  week: Readonly<Pick<EventsReadQuery, "filter" | "sort"> & { sunday: string }>,
): ReadOptions<CalendarEventRecord[]> {
  const { filter, sort, sunday } = week;
  const days = [sunday, addCalendarDays(sunday, WEEK_DAYS - 1)] as const;

  return {
    queryFn: async ({ signal }) =>
      readEveryEvent(
        client,
        { days, filter, sort },
        { signal, size: CALENDAR_PAGE_SIZE },
      ),
    queryKey: ["weekEvents", sunday, filter ?? null, sort ?? null],
  };
}

// 🔏 Private Functions
