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
        path: "Aries",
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
          views: [],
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
          views: [],
        }),
      { wrapper },
    );

    expect(result.current.fields.map((field) => field.id)).toContain(
      "tag:tag-sign",
    );
  });

  it("scopes skyfield filter rules to real Sign, Body, and Aspect tag facets and strips non-skyfield rules", async () => {
    const skyFacets = [
      ...FACETS,
      facet({
        id: "root-body",
        name: "Body",
        values: [
          facetValue({
            count: 5,
            depth: 2,
            id: "tag-sun",
            name: "Sun",
            path: "Luminary / Sun",
          }),
        ],
      }),
      facet({
        id: "root-aspect",
        name: "Aspect",
        values: [
          facetValue({
            count: 5,
            depth: 2,
            id: "tag-major",
            name: "Major",
            path: "Simple / Major",
          }),
        ],
      }),
      facet({
        id: "root-lunar",
        name: "Lunar",
        values: [
          facetValue({
            count: 2,
            depth: 1,
            id: "tag-full-moon",
            name: "Full Moon",
            path: "Full Moon",
          }),
        ],
      }),
    ];
    const { wrapper } = await createSearchWrapper({
      filter: filterGroup(
        "and",
        fieldRule("tag:root-lunar", "is_any_of", ["tag-full-moon"]),
        fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"]),
        fieldRule("tag:root-body", "is_any_of", ["tag-sun"]),
      ),
    });
    const { result } = renderHook(
      () =>
        useFilterScope({
          effectiveFilter: undefined,
          facets: skyFacets,
          layout: "skyfield",
          views: [],
        }),
      { wrapper },
    );

    expect(result.current.fields.map((field) => field.id)).toStrictEqual([
      "tag:tag-sign",
      "tag:root-body",
      "tag:root-aspect",
    ]);
    expect(result.current.query.rules).toHaveLength(2);
    expect(result.current.query.rules[0]).toMatchObject({
      path: ["tag:tag-sign"],
    });
    expect(result.current.query.rules[1]).toMatchObject({
      path: ["tag:root-body"],
    });
  });
});
