import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../testing/render-with-search";

import { useViews } from "./hooks/use-views/use-views";
import { useViewStrip } from "./use-view-strip";

import type { ViewDefinition } from "../../../components/querying/query-bar/components/view-strip/view-strip.types";

vi.mock(
  import("../../../components/querying/query-bar/components/view-strip/view-strip.constants"),
  async (importOriginal) => {
    const original = await importOriginal();
    const views: ViewDefinition[] = [
      {
        description: "Two roots at once.",
        filter: [
          { paths: ["Phase"], root: "Lunar" },
          { paths: ["Simple / Major"], root: "Aspect" },
        ],
        group: [],
        icon: "layers",
        id: "two-roots",
        name: "Two Roots",
        sort: [],
      },
      {
        description: "A root with an exception.",
        filter: [
          { except: ["Simple / Major"], paths: ["Simple"], root: "Aspect" },
        ],
        group: [],
        icon: "layers",
        id: "with-exception",
        name: "With Exception",
        sort: [],
      },
      {
        description: "A root with a tag of another root left out.",
        filter: [{ paths: ["Simple / Major"], root: "Aspect" }],
        group: [],
        icon: "layers",
        id: "with-omission",
        name: "With Omission",
        omit: [{ paths: ["Phase"], root: "Lunar" }],
        sort: [],
      },
    ];

    return { ...original, VIEWS: views };
  },
);

const FACETS = [
  facet({
    id: "aspect",
    name: "Aspect",
    values: [
      facetValue({
        count: 9,
        depth: 1,
        id: "simple",
        name: "Simple",
        path: "Simple",
      }),
      facetValue({
        count: 4,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Simple / Major",
      }),
    ],
  }),
  facet({
    id: "lunar",
    name: "Lunar",
    values: [
      facetValue({
        count: 4,
        depth: 1,
        id: "monthly",
        name: "Phase",
        path: "Phase",
      }),
    ],
  }),
];

/**
 * The filter picking a view writes to the link.
 */
async function pickView(id: string): Promise<unknown> {
  const { getSearch, wrapper } = await createSearchWrapper({});
  const { result } = renderHook(
    () => useViewStrip({ ...useViews({ facets: FACETS }), facets: FACETS }),
    {
      wrapper,
    },
  );

  act(() => {
    result.current.menu.onValueChange([id]);
  });
  await waitFor(() => {
    expect(getSearch().filter).toBeDefined();
  });

  return getSearch().filter;
}

describe(useViewStrip, () => {
  it("joins the tags of several roots a view filters by with an or", async () => {
    await expect(pickView("two-roots")).resolves.toMatchObject({
      combinator: "or",
      rules: [
        { path: ["tag:lunar"], value: ["monthly"] },
        { path: ["tag:aspect"], value: ["major"] },
      ],
    });
  });

  it("keeps the view's tags and leaves out the omitted tags of another root, alongside them", async () => {
    await expect(pickView("with-omission")).resolves.toMatchObject({
      combinator: "and",
      rules: [
        {
          combinator: "and",
          rules: [
            { operator: "is_any_of", path: ["tag:aspect"], value: ["major"] },
          ],
        },
        { operator: "is_none_of", path: ["tag:lunar"], value: ["monthly"] },
      ],
    });
  });

  it("keeps a root's tags and leaves out the ones the view excepts", async () => {
    await expect(pickView("with-exception")).resolves.toMatchObject({
      combinator: "and",
      rules: [
        {
          combinator: "and",
          rules: [
            {
              operator: "is_any_of",
              path: ["tag:aspect"],
              value: ["simple"],
            },
            { operator: "is_none_of", path: ["tag:aspect"], value: ["major"] },
          ],
        },
      ],
    });
  });
});
