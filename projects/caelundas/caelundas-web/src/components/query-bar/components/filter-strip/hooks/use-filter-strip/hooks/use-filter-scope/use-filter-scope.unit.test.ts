import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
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
});
