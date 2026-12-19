import { toEventGroupingInput } from "../../../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.utilities";
import {
  readCalendarEvents,
  toCalendarEventsInput,
} from "../../../../../../../../../layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-events-api.utilities";
import { DERIVED_FIELD_IDS } from "../../../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { getMonthGrid } from "../../../../../../../../hooks/use-calendar-days/calendar-days.utilities";

import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventGroupLevelInput,
} from "../../../../../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  EventsReadQuery,
} from "../../../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { QuerySortLevel } from "../../../../../../../../../query-bar/components/sort-strip/sort-strip.types";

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

/**
 * The query of the events through a whole week of the anchor's month, which its bars draw.
 */
export function toSpanningQuery(
  options: Readonly<{
    anchor: Date;
    days: readonly [string, string];
    filter: EventFilterGroupInput | null | undefined;
    grouping: readonly EventGroupLevelInput[];
    sort: null | QuerySortLevel[] | undefined;
  }>,
): EventsReadQuery {
  const { anchor, days, filter, grouping, sort } = options;

  return {
    days,
    filter: toSpanningFilter(filter, getMonthGrid(anchor).weeks),
    grouping: toEventGroupingInput(grouping),
    sort,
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
