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
        depth: 1,
        id: "tag-aries",
        name: "Aries",
        names: ["Aries"],
        path: "aries",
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

  it("offers all non-daily celestial facets in the skyfield layout while preserving the shared filter", async () => {
    const skyFacets = [
      ...FACETS,
      facet({
        id: "planetary",
        name: "Planetary",
        values: [
          facetValue({
            count: 5,
            depth: 2,
            id: "planetary_direction_retrograde",
            name: "Retrograde",
            names: ["Direction", "Retrograde"],
            path: "direction_retrograde",
          }),
        ],
      }),
      facet({
        id: "daily",
        name: "Daily",
        values: [
          facetValue({
            count: 2,
            depth: 2,
            id: "daily_solar_rise",
            name: "Rise",
            names: ["Solar", "Rise"],
            path: "solar_rise",
          }),
        ],
      }),
    ];
    const sharedFilter = filterGroup(
      "and",
      fieldRule("tag:planetary", "is_any_of", [
        "planetary_direction_retrograde",
      ]),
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
      "tag:planetary",
    );
    expect(result.current.fields.map((field) => field.id)).not.toContain(
      "tag:daily",
    );
    expect(result.current.query).toStrictEqual(sharedFilter);
  });
});
