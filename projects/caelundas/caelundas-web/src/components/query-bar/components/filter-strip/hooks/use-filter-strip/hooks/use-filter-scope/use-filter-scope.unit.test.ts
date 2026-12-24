import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import {
  fieldRule,
  filterGroup,
} from "../../../../../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";

import { useFilterScope } from "./use-filter-scope";

const FACETS = [
  facet({
    id: "tag-sign",
    name: "Sign",
    values: [
      facetValue({
        count: 3,
        id: "tag-aries",
        name: "Aries",
      }),
    ],
  }),
];

describe(useFilterScope, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(
      () =>
        useFilterScope({
          effectiveFilter: undefined,
          facets: FACETS,
        }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      fields: expect.any(Array),
      onChange: expect.any(Function),
      query: expect.anything(),
    });
  });

  it("offers every tag root, whatever columns a table shows", async () => {
    const { wrapper } = await createSearchWrapper({
      "select.columns": ["name", "start", "end"],
    });
    const { result } = renderHook(
      () =>
        useFilterScope({
          effectiveFilter: undefined,
          facets: FACETS,
        }),
      { wrapper },
    );

    expect(result.current.fields.map((field) => field.id)).toContain(
      "tag:tag-sign",
    );
  });

  it("offers all non-terrestrial celestial facets in the skyfield layout while preserving the shared filter", async () => {
    const skyFacets = [
      ...FACETS,
      facet({
        id: "direction",
        name: "Direction",
        section: "Planetary",
        values: [
          facetValue({
            count: 5,
            id: "direction_retrograde",
            name: "Retrograde",
          }),
        ],
      }),
      facet({
        id: "solar-day",
        name: "Solar Day",
        section: "Terrestrial",
        values: [
          facetValue({
            count: 2,
            id: "solar-day_sunrise",
            name: "Sunrise",
          }),
        ],
      }),
    ];
    const sharedFilter = filterGroup(
      "and",
      fieldRule("tag:direction", "is_any_of", ["direction_retrograde"]),
    );
    const { wrapper } = await createSearchWrapper({
      filter: sharedFilter,
    });
    const { result } = renderHook(
      () =>
        useFilterScope({
          effectiveFilter: undefined,
          facets: skyFacets,
          layout: "skyfield",
        }),
      { wrapper },
    );

    expect(result.current.fields.map((field) => field.id)).toContain(
      "tag:direction",
    );
    expect(result.current.fields.map((field) => field.id)).not.toContain(
      "tag:solar-day",
    );
    expect(result.current.query).toStrictEqual(sharedFilter);
  });
});
