import { vi } from "vitest";

import { EMPTY_EVENT_FILTER } from "../../src/components/query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { createEventGroupFields } from "../../src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { DERIVED_FACETS, facet, facetValue } from "./calendar-builders";

import type { CalendarEventRecord } from "../../src/components/calendar-frame/events-api.types";
import type { EventQueryValue } from "../../src/components/calendar-page/components/index-calendar/components/event-menu/event-menu.types";
import type {
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../src/graphql/generated/operations";

/**
 * A tag of the fixture facets, one level beneath its parent's.
 */
function createValue(
  id: string,
  name: string,
  depth: number,
  path: string,
): FacetValueFieldsFragment {
  return facetValue({ count: 1, depth, id, name, path });
}

/** Two tag roots: Body with two planets, Aspect down to Conjunct. */
export const QUERY_FACETS: readonly FacetFieldsFragment[] = [
  facet({
    id: "root-body",
    name: "Body",
    values: [
      createValue("tag-sun", "Sun", 1, "Sun"),
      createValue("tag-mars", "Mars", 1, "Mars"),
    ],
  }),
  facet({
    id: "root-aspect",
    name: "Aspect",
    values: [
      createValue("tag-simple", "Simple", 1, "Simple"),
      createValue("tag-major", "Major", 2, "Simple / Major"),
      createValue("tag-conjunct", "Conjunct", 3, "Simple / Major / Conjunct"),
    ],
  }),
];

/** A Mars conjunction, Wednesday 15:20 New York, ending two days on. */
export const QUERY_EVENT: CalendarEventRecord = {
  color: null,
  durationMinutes: 2880,
  end: new Date("2026-03-06T20:20:00.000Z"),
  groups: [],
  id: "event-mars-conjunct",
  name: "Mars Conjunct Venus",
  note: "",
  start: new Date("2026-03-04T20:20:00.000Z"),
  tags: [
    {
      depth: 3,
      id: "tag-conjunct",
      name: "Conjunct",
      path: "Aspect / Simple / Major / Conjunct",
    },
    { depth: 1, id: "tag-mars", name: "Mars", path: "Body / Mars" },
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
