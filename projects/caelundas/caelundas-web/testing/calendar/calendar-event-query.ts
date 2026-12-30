import { vi } from "vitest";

import { createEventGroupFields } from "../../src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { DERIVED_FACETS, facet, facetValue } from "./calendar-builders";
import { createEventRecord } from "./calendar-records";

import type {
  CalendarEventRecord,
  FacetFieldsFragment,
} from "../../src/components/calendar-frame/events-api.types";
import type { EventQueryValue } from "../../src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.types";

/** Body with two bodies, and Simple Aspect with Conjunct under Major. */
export const QUERY_FACETS: readonly FacetFieldsFragment[] = [
  facet({
    id: "body",
    isDefaultGroup: false,
    name: "Body",
    section: "Body",
    values: [
      facetValue({ count: 1, id: "body-sun", name: "Sun" }),
      facetValue({ count: 1, id: "body-mars", name: "Mars" }),
    ],
  }),
  facet({
    id: "simple-aspect",
    isDefaultGroup: false,
    name: "Simple Aspect",
    section: "Aspect",
    values: [
      facetValue({
        count: 1,
        id: "simple-aspect-conjunct",
        name: "Conjunct",
        section: "Major",
      }),
    ],
  }),
];

/** A Mars conjunction, Wednesday 15:20 New York, ending two days on. */
export const QUERY_EVENT: CalendarEventRecord = createEventRecord({
  attributes: [
    {
      depth: 1,
      id: "simple-aspect-conjunct",
      name: "Conjunct",
      names: ["Simple Aspect", "Conjunct"],
      path: "simple-aspect_conjunct",
    },
    {
      depth: 1,
      id: "body-mars",
      name: "Mars",
      names: ["Body", "Mars"],
      path: "body_mars",
    },
  ],
  durationMinutes: 2880,
  end: new Date("2026-03-06T20:20:00.000Z"),
  id: "event-mars-conjunct",
  name: "Mars Conjunct Venus",
  start: new Date("2026-03-04T20:20:00.000Z"),
  timezone: "America/New_York",
});

/**
 * The query the event menu reads: no link, so the default grouping, sort and an empty filter; the handlers are spies.
 */
export function createQueryValue(
  overrides: Partial<EventQueryValue> = {},
): EventQueryValue {
  return {
    fields: createEventGroupFields([...QUERY_FACETS, ...DERIVED_FACETS]),
    filter: [],
    grouping: { levels: [] },
    isDefaultGrouping: true,
    layout: "table",
    onFilterChange: vi.fn<EventQueryValue["onFilterChange"]>(),
    onGroupingChange: vi.fn<EventQueryValue["onGroupingChange"]>(),
    onSortChange: vi.fn<EventQueryValue["onSortChange"]>(),
    sort: undefined,
    ...overrides,
  };
}

/** The pick a writer was last called with, and what it makes of the link's levels. */
export function lastWritten<Held, Made>(
  writer: (field: string, write: (held: Held) => Made) => void,
  held: Held,
): [string, Made] {
  const call = vi.mocked(writer).mock.lastCall;

  if (call === undefined) throw new Error("Nothing was written.");

  const [field, write] = call;

  return [field, write(held)];
}
