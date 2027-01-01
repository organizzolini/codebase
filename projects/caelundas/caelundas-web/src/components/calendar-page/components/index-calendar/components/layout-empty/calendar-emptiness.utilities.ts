import { listMissingRules } from "@codebase/presentation";

import {
  calendarEventsOptions,
  readCalendarEvents,
  readShared,
} from "../../../../../calendar-frame/events-api.utilities";
import { isMetricLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import {
  toDays,
  toEventDays,
} from "../../hooks/use-calendar-days/calendar-days.utilities";
import {
  toCalendarEventsInput,
  toEventFilterInput,
} from "../layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import { TOP_FACET } from "../layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.constants";

import type {
  CalendarEventRecord,
  CalendarEventsRead,
  EventsDataset,
} from "../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  CalendarEmptiness,
  EmptinessContext,
} from "../../calendar-loader.types";
import type { GroupTree } from "../layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { QueryFilterNode } from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Explains why the load's days hold no events: from the top facet's total on a grouped layout, from the events on another.
 */
export async function describeLoad(
  client: QueryClient,
  search: CalendarSearch,
  context: EmptinessContext &
    Readonly<{
      events: Promise<{ events: readonly CalendarEventRecord[] }>;
      groups: Promise<GroupTree | null>;
    }>,
): Promise<CalendarEmptiness | null> {
  if (search.layout === "skyfield") {
    return null;
  }

  const [{ events }, groups] = await Promise.all([
    context.events,
    context.groups,
  ]);
  const cleared = toEventFilterInput(listMissingRules([], context.attributes));

  if (groups !== null) {
    // A top facet without groups lists no events, as for any empty load.
    return groups.store.facets.get(TOP_FACET)?.page.total === 0
      ? describeEmptiness(client, { ...context, cleared, eventDays: [] })
      : null;
  }

  if (isMetricLayout(search.layout)) {
    return null;
  }

  return describeEmptiness(client, {
    ...context,
    cleared,
    // Each event's days, read once for every check.
    eventDays: Array.from(events, toOwnEventDays),
  });
}

// 🔏 Private Functions

/** Reads the span and zone of the whole dataset through `calendarEvents`, or nothing when empty. */
async function describeDataset(
  client: QueryClient,
  signal?: AbortSignal,
): Promise<EventsDataset | null> {
  const answer = await readShared(
    client,
    calendarEventsOptions({
      metrics: ["events", "first-start", "last-start"],
      query: { pagination: { page: 1, size: 1 } },
    }),
    signal,
  );
  const values = new Map(
    answer.values.map((item) => [item.metric, item.value]),
  );
  const count = values.get("events");
  const firstStart = values.get("first-start");
  const lastStart = values.get("last-start");

  return typeof count === "number" &&
    count > 0 &&
    typeof firstStart === "number" &&
    typeof lastStart === "number"
    ? {
        count,
        end: new Date(lastStart),
        start: new Date(firstStart),
        timezone: answer.timezone,
      }
    : null;
}

/**
 * Explains why the view's days hold no events, from the span of all the data, and a one-row probe when filtered.
 */
async function describeEmptiness(
  client: QueryClient,
  data: EmptinessContext & {
    /** What clearing the filters leaves: the required ones, or null. */
    cleared: null | QueryFilterNode;
    eventDays: readonly (readonly [string, string])[];
  },
): Promise<CalendarEmptiness | null> {
  const { cleared, eventDays, filter, signal, visible } = data;
  const days = toDays(visible);

  if (hasShown(eventDays, days)) {
    return null;
  }

  const dataset = await describeDataset(client, signal);

  if (dataset === null) {
    return { kind: "database" };
  }

  if (visible.end <= dataset.start) {
    return { dataset, jumpTo: dataset.start, kind: "range" };
  }

  if (visible.start > dataset.end) {
    return { dataset, jumpTo: dataset.end, kind: "range" };
  }

  // Clearing filters that are already the required ones would change nothing.
  if (JSON.stringify(filter) === JSON.stringify(cleared)) {
    return { kind: "match" };
  }

  // One event the cleared filters show is all the notice asks: the latest ending, so a midnight ending answers only when none ends later.
  const [answer] = await readCalendarEvents(
    client,
    [
      toCalendarEventsInput({
        days,
        filter: cleared,
        pagination: { page: 1, size: 1 },
        sort: [{ field: "end", order: "DESCENDING" }],
      }),
    ],
    signal,
  );

  return hasShown(Array.from(readProbeEvents(answer), toOwnEventDays), days)
    ? { kind: "filter" }
    : { kind: "match" };
}

/**
 * Whether an event's days overlap the days a view shows.
 */
function hasShown(
  eventDays: readonly (readonly [string, string])[],
  days: readonly [string, string],
): boolean {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const [startDay, lastDay] of eventDays) {
    if (startDay <= days[1] && lastDay >= days[0]) {
      return true;
    }
  }

  return false;
}

/**
 * Extracts event records from an optional `calendarEvents` probe answer.
 */
function readProbeEvents(
  answer: CalendarEventsRead | undefined,
): readonly CalendarEventRecord[] {
  return answer?.eventPage?.events ?? [];
}

/**
 * An event's first and last days, in its own zone.
 */
function toOwnEventDays(event: CalendarEventRecord): [string, string] {
  return toEventDays(event, event.timezone);
}
