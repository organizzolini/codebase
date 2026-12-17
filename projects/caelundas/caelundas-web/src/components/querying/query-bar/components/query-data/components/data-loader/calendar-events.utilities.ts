import { findEventPage } from "../data-api/events-api.utilities";

import type { EventsReadQuery } from "../data-api/events-api.types";
import type { CalendarEventRecord } from "./calendar-records.types";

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

// 🔏 Private Functions
