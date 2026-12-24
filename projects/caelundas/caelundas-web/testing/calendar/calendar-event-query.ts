import { vi } from "vitest";

import { EMPTY_EVENT_FILTER } from "../../src/components/query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { createEventGroupFields } from "../../src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { DERIVED_FACETS, facet, facetValue } from "./calendar-builders";

import type { CalendarEventRecord } from "../../src/components/calendar-frame/events-api.types";
import type { EventQueryValue } from "../../src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.types";
import type { FacetFieldsFragment } from "../../src/graphql/generated/operations";

/** Body with two bodies, and Simple Aspect with Conjunct under Major. */
export const QUERY_FACETS: readonly FacetFieldsFragment[] = [
  facet({
    id: "body",
    isDefaultGroup: false,
    name: "Body",
    section: "Body",
    values: [
      facetValue({ count: 1, id: "body_sun", name: "Sun" }),
      facetValue({ count: 1, id: "body_mars", name: "Mars" }),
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
        id: "simple-aspect_conjunct",
        name: "Conjunct",
        section: "Major",
      }),
    ],
  }),
];

/** A Mars conjunction, Wednesday 15:20 New York, ending two days on. */
export const QUERY_EVENT: CalendarEventRecord = {
  color: null,
  durationMinutes: 2880,
  end: new Date("2026-03-06T20:20:00.000Z"),
  id: "event-mars-conjunct",
  name: "Mars Conjunct Venus",
  note: "",
  start: new Date("2026-03-04T20:20:00.000Z"),
  tags: [
    {
      depth: 1,
      id: "simple-aspect_conjunct",
      name: "Conjunct",
      names: ["Simple Aspect", "Conjunct"],
      path: "simple-aspect_conjunct",
    },
    {
      depth: 1,
      id: "body_mars",
      name: "Mars",
      names: ["Body", "Mars"],
      path: "body_mars",
    },
  ],
  timezone: "America/New_York",
};

/**
 * The query the event menu reads: no link, so the default grouping, sort and an empty filter; the handlers are spies.
 */
export function createQueryValue(
  overrides: Partial<EventQueryValue> = {},
): EventQueryValue {
  return {
    fields: createEventGroupFields([...QUERY_FACETS, ...DERIVED_FACETS]),
    filter: EMPTY_EVENT_FILTER,
    grouping: [],
    isDefaultGrouping: true,
    layout: "table",
    onFilterChange: vi.fn<EventQueryValue["onFilterChange"]>(),
    onGroupingChange: vi.fn<EventQueryValue["onGroupingChange"]>(),
    onSortChange: vi.fn<EventQueryValue["onSortChange"]>(),
    sort: undefined,
    ...overrides,
  };
}
