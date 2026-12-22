import { readCalendarEvents } from "../../../../../calendar-frame/events-api.utilities";
import { toCalendarEventsInput } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import { DERIVED_FIELD_IDS } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";

import type {
  CalendarEventRecord,
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventsReadQuery,
} from "../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/**
 * Reads every page of a query's events, flat; rejects, sending no more requests, once the signal is aborted.
 */
export async function readEveryEvent(
  query: EventsReadQuery,
  limit: number,
  signal?: AbortSignal,
): Promise<CalendarEventRecord[]> {
  const events: CalendarEventRecord[] = [];
  let count = 1;

  for (let page = 1; page <= count; page += 1) {
    signal?.throwIfAborted();

    const [answer] = await readCalendarEvents([
      toCalendarEventsInput({
        ...query,
        grouping: undefined,
        pagination: { limit, page },
      }),
    ]);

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
 * The rule an event meets when it overlaps a day.
 */
function toDayRule(day = ""): EventFilterRuleInput {
  return {
    filterOperator: "BETWEEN",
    path: [DERIVED_FIELD_IDS.date],
    values: [day, day],
  };
}
