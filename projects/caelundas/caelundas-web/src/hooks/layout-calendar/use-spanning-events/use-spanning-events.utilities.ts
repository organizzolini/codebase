import { DERIVED_FIELD_IDS } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { findEventPage } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import type { EventsReadQuery } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
} from "../../../graphql/generated/operations";

// 🌎 Public Functions

/**
 * Reads every page of a query's events, flat.
 */
export async function readEveryEvent(
  query: EventsReadQuery,
  limit: number,
): Promise<CalendarEventRecord[]> {
  const events: CalendarEventRecord[] = [];
  let count = 1;

  for (let page = 1; page <= count; page += 1) {
    const read = await findEventPage({
      ...query,
      page: { flat: true, limit, page },
    });

    events.push(...read.events);
    count = read.page.count;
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
