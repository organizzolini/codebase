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
  names: readonly string[],
): FacetValueFieldsFragment {
  return facetValue({
    count: 1,
    depth,
    id,
    name,
    names: [...names],
    path: names.join("_").toLowerCase(),
  });
}

/** Two tag roots: Body with two planets, Aspect down to Conjunct. */
export const QUERY_FACETS: readonly FacetFieldsFragment[] = [
  facet({
    id: "body",
    name: "Body",
    values: [
      createValue("body_luminary_sun", "Sun", 1, ["Sun"]),
      createValue("body_planet_mars", "Mars", 1, ["Mars"]),
    ],
  }),
  facet({
    id: "aspect",
    name: "Aspect",
    values: [
      createValue("aspect_simple", "Simple", 1, ["Simple"]),
      createValue("aspect_simple_major", "Major", 2, ["Simple", "Major"]),
      createValue("aspect_harmonic_harmonic-1_conjunct", "Conjunct", 3, [
        "Simple",
        "Major",
        "Conjunct",
      ]),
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
      depth: 3,
      id: "aspect_harmonic_harmonic-1_conjunct",
      name: "Conjunct",
      names: ["Aspect", "Simple", "Major", "Conjunct"],
      path: "aspect_simple_major_conjunct",
    },
    {
      depth: 1,
      id: "body_planet_mars",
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
