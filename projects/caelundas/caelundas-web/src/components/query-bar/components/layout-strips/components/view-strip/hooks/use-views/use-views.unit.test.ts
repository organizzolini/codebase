import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { EMPTY_EVENT_FILTER } from "../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import { useViews } from "./use-views";

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { UseViewsResult } from "./use-views.types";

const ASPECT = facet({
  id: "aspect",
  name: "Aspect",
  values: [
    ["simple", "Simple"],
    ["major", "Simple / Major"],
    ["trine", "Simple / Major / Trine"],
    ["square", "Simple / Major / Square"],
    ["compound", "Compound"],
    ["triple", "Compound / Triple"],
    ["yod", "Compound / Triple / Yod"],
  ].map(([id = "", path = ""]) =>
    facetValue({
      count: 1,
      depth: path.split(" / ").length,
      id,
      name: id,
      path,
    }),
  ),
});

const BODY = facet({
  id: "body",
  name: "Body",
  values: [
    ["luminary", "Luminary"],
    ["sun", "Luminary / Sun"],
    ["planet", "Planet"],
    ["venus", "Planet / Venus"],
  ].map(([id = "", path = ""]) =>
    facetValue({
      count: 1,
      depth: path.split(" / ").length,
      id,
      name: id,
      path,
    }),
  ),
});

const BOUNDARY = facet({
  id: "temporality",
  name: "Temporality",
  values: [
    facetValue({
      count: 1,
      depth: 2,
      id: "boundary",
      name: "Boundary",
      path: "Perfective / Boundary",
    }),
  ],
});

const SIGN = facet({
  id: "sign",
  name: "Sign",
  values: [
    facetValue({
      count: 1,
      depth: 2,
      id: "full",
      name: "Full",
      path: "Transit / Full",
    }),
  ],
});

/** The views the hook resolves over some facets. */
function render(facets: readonly FacetFieldsFragment[]): UseViewsResult {
  return renderHook(() => useViews({ facets })).result.current;
}

describe(useViews, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useViews({ facets: [] }));

    expect(result.current).toStrictEqual({
      opening: undefined,
      views: [expect.objectContaining({ id: "all-events" })],
    });
  });

  it("offers only the views the data has tags for, with All Events unfiltered", () => {
    const { views } = render([ASPECT]);

    expect(views.map((view) => view.id)).toStrictEqual([
      "aspects",
      "all-events",
    ]);
    expect(views.at(-1)?.filter).toBe(EMPTY_EVENT_FILTER);
  });

  it("groups Aspects by each pattern, then by each body", () => {
    const [aspects] = render([ASPECT, BODY]).views;

    expect(aspects?.group).toStrictEqual([
      { field: "tag:aspect", tags: ["trine", "square", "yod"] },
      { field: "tag:body", tags: ["sun", "venus"] },
    ]);
  });

  it("ands the kept tags with each omitted tag, or keeps them alone with none", () => {
    const { views } = render([ASPECT]);
    const [withoutOmission] = views;
    const [withOmission] = render([ASPECT, BOUNDARY]).views;

    expect(withoutOmission?.filter).toMatchObject({
      combinator: "and",
      id: "view-aspects",
      rules: [{ combinator: "or", id: "view-aspects-0-or" }],
    });
    expect(withOmission?.filter).toMatchObject({
      combinator: "and",
      id: "view-aspects",
      rules: [
        { combinator: "and", id: "view-aspects-kept" },
        {
          operator: "is_none_of",
          path: ["tag:temporality"],
          value: ["boundary"],
        },
      ],
    });
  });

  it("names Signs as the opening view once the data has its tags", () => {
    expect(render([ASPECT]).opening).toBeUndefined();
    expect(render([SIGN]).opening?.id).toBe("signs");
  });
});
