import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import {
  CUSTOM_VIEW_ICON,
  VIEWS,
} from "../../../components/querying/query-bar/components/view-strip/view-strip.constants";

import { useViews } from "./hooks/use-views/use-views";
import { useViewStrip } from "./use-view-strip";

import type { RenderedSearch } from "../../../../testing/render-with-search";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { UseViewStripResult } from "./use-view-strip.types";

const FACETS = [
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

const ALL_FACETS: FacetFieldsFragment[] = [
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
      facetValue({
        count: 4,
        depth: 3,
        id: "trine",
        name: "Trine",
        path: "Simple / Major / Trine",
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
 * What picking a view writes to the link.
 */
interface PickedView {
  filter: EventFilterQuery | undefined;
  group: ReturnType<RenderedSearch["getSearch"]>["group"];
  id: string;
  sort: ReturnType<RenderedSearch["getSearch"]>["sort"];
}

const COUNT_SORT = [{ direction: "desc", key: "count" }];

const SIGN_FACETS: FacetFieldsFragment[] = [
  facet({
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
      facetValue({
        count: 1,
        depth: 2,
        id: "aries",
        name: "Aries",
        path: "Zodiac / Aries",
      }),
    ],
  }),
];

/**
 * The views the hook offers over some facets, each as the link it writes when picked.
 */
async function viewsOf(
  facets: readonly FacetFieldsFragment[],
): Promise<PickedView[]> {
  // A sort keeps each link off the opening view, so only the pick writes it.
  const { wrapper } = await createSearchWrapper({ sort: COUNT_SORT });
  const { result } = renderHook(
    () => useViewStrip({ ...useViews({ facets }), facets }),
    { wrapper },
  );
  const ids = result.current.menu.items.map((item) => item.value);
  const views: PickedView[] = [];

  for (const id of ids) {
    const picked = await createSearchWrapper({ sort: COUNT_SORT });
    const { result: strip } = renderHook(
      () => useViewStrip({ ...useViews({ facets }), facets }),
      {
        wrapper: picked.wrapper,
      },
    );

    act(() => {
      strip.current.menu.onValueChange([id]);
    });
    await waitFor(() => {
      expect(picked.getSearch().filter).toBeDefined();
    });

    const { filter, group, sort } = picked.getSearch();

    views.push({ filter, group, id, sort });
  }

  return views;
}

const [LUNAR] = await viewsOf(FACETS);

/**
 * Renders the hook on a link, with the router a page gives it.
 */
async function renderStrip(
  query: EventFilterQuery,
  search: Readonly<Record<string, unknown>> = {},
): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseViewStripResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper({
    filter: query,
    ...search,
  });
  const { result } = renderHook(
    () =>
      useViewStrip({
        effectiveFilter: query,
        ...useViews({ facets: FACETS }),
        facets: FACETS,
      }),
    { wrapper },
  );

  return { getSearch, result };
}

const ANY_ARRAY: unknown = expect.any(Array);
const ANY_FUNCTION: unknown = expect.any(Function);
const ANY_STRING: unknown = expect.any(String);

describe(useViewStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(
      () => useViewStrip({ ...useViews({ facets: FACETS }), facets: FACETS }),
      {
        wrapper,
      },
    );

    expect(result.current).toStrictEqual({
      closeOnPick: true,
      facets: [
        {
          icon: expect.anything(),
          key: "view",
          label: ANY_STRING,
          menu: expect.objectContaining({
            items: ANY_ARRAY,
            multiple: false,
            onValueChange: ANY_FUNCTION,
            placeholder: "Search views...",
            value: ANY_ARRAY,
          }),
        },
      ],
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({ items: ANY_ARRAY }),
      names: [ANY_STRING],
      title: "View",
    });
  });

  it("names the view the filter, group and sort match, and ticks it", async () => {
    const { result } = await renderStrip(LUNAR?.filter ?? EMPTY_EVENT_FILTER, {
      group: LUNAR?.group,
      sort: LUNAR?.sort,
    });

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("Lunar");
    });

    expect(result.current.menu.value).toStrictEqual([LUNAR?.id]);
  });

  it("lists the views the facets have the tags for, with an icon on each", async () => {
    const { result } = await renderStrip(EMPTY_EVENT_FILTER);

    await waitFor(() => {
      expect(result.current.menu.items.length).toBeGreaterThan(0);
    });

    expect(result.current.menu.items.map((item) => item.label)).toContain(
      "Lunar",
    );
    expect(
      result.current.menu.items.every((item) => item.icon !== undefined),
    ).toBe(true);
  });

  it("names All Events when nothing is filtered, grouped or sorted", async () => {
    const { result } = await renderStrip(EMPTY_EVENT_FILTER);

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("All Events");
    });
  });

  it("names a change away from a view Custom", async () => {
    const { result } = await renderStrip(LUNAR?.filter ?? EMPTY_EVENT_FILTER);

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("Custom");
    });

    expect(result.current.menu.value).toStrictEqual([]);
  });

  it("writes the filter, group and sort of the view picked", async () => {
    const { getSearch, result } = await renderStrip(EMPTY_EVENT_FILTER);

    await waitFor(() => {
      expect(result.current.menu.items.length).toBeGreaterThan(0);
    });

    result.current.menu.onValueChange([LUNAR?.id ?? ""]);

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual(LUNAR?.sort);
    });

    expect(getSearch().filter).toStrictEqual(
      LUNAR?.filter ?? EMPTY_EVENT_FILTER,
    );
    expect(getSearch().group).toStrictEqual(LUNAR?.group);
  });

  it("writes nothing for a view the data lacks", async () => {
    const { getSearch, result } = await renderStrip(EMPTY_EVENT_FILTER);
    const before = getSearch();

    result.current.menu.onValueChange([]);
    result.current.menu.onValueChange(["narnia"]);

    expect(getSearch()).toStrictEqual(before);
  });

  it("opens a link with no filter, group or sort on Signs, in place of its entry", async () => {
    const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper(
      {},
    );
    const before = getHistoryLength();

    renderHook(
      () =>
        useViewStrip({
          ...useViews({ facets: SIGN_FACETS }),
          facets: SIGN_FACETS,
        }),
      { wrapper },
    );

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([
        { field: "tag:sign", tags: ["aries"] },
      ]);
    });

    expect(getSearch().sort).toStrictEqual([
      { direction: "asc", key: "tag", tag: "tag:sign" },
    ]);
    expect(getHistoryLength()).toBe(before);
  });

  it("leaves a link that names a filter as it is", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      filter: EMPTY_EVENT_FILTER,
    });
    const { result } = renderHook(
      () =>
        useViewStrip({
          ...useViews({ facets: SIGN_FACETS }),
          facets: SIGN_FACETS,
        }),
      {
        wrapper,
      },
    );

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("All Events");
    });

    expect(getSearch().group).toBeUndefined();
  });

  describe("the views the data can show", () => {
    let views: PickedView[] = [];

    beforeAll(async () => {
      views = await viewsOf(ALL_FACETS);
    });

    it("keeps the views whose tags the data has, then All Events", () => {
      expect(views.map((view) => view.id)).toStrictEqual([
        "aspects",
        "lunar",
        "all-events",
      ]);
    });

    it("filters to the tags, groups by the patterns the data has and sorts by the root's order", () => {
      expect(views[0]).toMatchObject({
        filter: {
          rules: [
            { operator: "is_any_of", path: ["tag:aspect"], value: ["simple"] },
          ],
        },
        group: [{ field: "tag:aspect", tags: ["trine"] }],
        sort: [{ direction: "asc", key: "tag", tag: "tag:aspect" }],
      });
    });

    it("leaves All Events with no filter, grouping or sort", () => {
      expect(views.at(-1)).toMatchObject({
        filter: EMPTY_EVENT_FILTER,
        group: undefined,
        sort: undefined,
      });
    });

    it("offers only All Events when the data has no tags", async () => {
      const empty = await viewsOf([]);

      expect(empty.map((view) => view.id)).toStrictEqual(["all-events"]);
    });

    it("drops a group level and a sort of a root the data lacks, keeping the rest", async () => {
      const resolved = await viewsOf([
        facet({
          id: "sign",
          name: "Sign",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "transit",
              name: "Transit",
              path: "Transit",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "full",
              name: "Full",
              path: "Transit / Full",
            }),
            facetValue({
              count: 1,
              depth: 1,
              id: "zodiac",
              name: "Zodiac",
              path: "Zodiac",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "aries",
              name: "Aries",
              path: "Zodiac / Aries",
            }),
          ],
        }),
      ]);
      const signs = resolved.find((view) => view.id === "signs");

      expect(signs?.group).toStrictEqual([
        { field: "tag:sign", tags: ["aries"] },
      ]);
      expect(signs?.sort).toStrictEqual([
        { direction: "asc", key: "tag", tag: "tag:sign" },
      ]);
    });

    it("leaves out a view whose roots the data has but whose tags it lacks", async () => {
      const roots = [
        "Aspect",
        "Body",
        "Daily",
        "Eclipse",
        "Lunar",
        "Planetary",
        "Retrograde",
        "Sign",
      ];
      const resolved = await viewsOf(
        roots.map((name) =>
          facet({
            id: name.toLowerCase(),
            name,
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "odd",
                name: "Odd",
                path: "Odd",
              }),
            ],
          }),
        ),
      );

      expect(resolved.map((view) => view.id)).toStrictEqual(["all-events"]);
    });

    it("groups the signs by each sign, then by each body, never by a body's class", async () => {
      const resolved = await viewsOf([
        facet({
          id: "zodiac",
          name: "Sign",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "zodiac-group",
              name: "Zodiac",
              path: "Zodiac",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "aries",
              name: "Aries",
              path: "Zodiac / Aries",
            }),
            facetValue({
              count: 1,
              depth: 1,
              id: "fire",
              name: "Fire",
              path: "Fire",
            }),
            facetValue({
              count: 1,
              depth: 1,
              id: "full",
              name: "Full",
              path: "Transit / Full",
            }),
          ],
        }),
        facet({
          id: "body",
          name: "Body",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "luminary",
              name: "Luminary",
              path: "Luminary",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "sun",
              name: "Sun",
              path: "Luminary / Sun",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "venus",
              name: "Venus",
              path: "Planet / Venus",
            }),
          ],
        }),
      ]);
      const [signs] = resolved;

      expect(signs?.id).toBe("signs");
      expect(signs?.filter).toMatchObject({
        rules: [
          { operator: "is_any_of", path: ["tag:zodiac"], value: ["full"] },
        ],
      });
      expect(signs?.group).toStrictEqual([
        { field: "tag:zodiac", tags: ["aries"] },
        { field: "tag:body", tags: ["sun", "venus"] },
      ]);
    });

    it("groups the synodic cycles by planet, then by each stage", async () => {
      const values = [
        ["synodic", "Synodic"],
        ["venusian", "Synodic / Venusian"],
        ["venusian-brightest", "Synodic / Venusian / Brightest"],
        ["venusian-closing", "Synodic / Venusian / Closing"],
        ["evening-closing", "Synodic / Venusian / Closing / Evening Closing"],
      ].map(([id = "", path = ""]) =>
        facetValue({ count: 1, depth: 1, id, name: id, path }),
      );
      const resolved = await viewsOf([
        facet({ id: "planetary", name: "Planetary", values }),
      ]);
      const synodic = resolved.find((view) => view.id === "synodic");

      expect(synodic?.group).toStrictEqual([
        { field: "tag:planetary", parent: "synodic" },
        {
          field: "tag:planetary",
          tags: ["venusian-brightest", "venusian-closing"],
        },
      ]);
    });

    it("joins the paths of a root as alternatives, one rule each, never in one rule", async () => {
      const resolved = await viewsOf([
        facet({
          id: "daily",
          name: "Daily",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "solar",
              name: "Solar",
              path: "Solar",
            }),
            facetValue({
              count: 1,
              depth: 1,
              id: "lunar",
              name: "Lunar",
              path: "Lunar",
            }),
          ],
        }),
      ]);
      const daily = resolved.find((view) => view.id === "terrestrial");

      expect(daily?.filter).toMatchObject({
        combinator: "and",
        rules: [
          {
            combinator: "or",
            rules: [
              { operator: "is_any_of", value: ["solar"] },
              { operator: "is_any_of", value: ["lunar"] },
            ],
          },
        ],
      });
    });

    it("gives every definition an icon, a description and a name", () => {
      for (const definition of VIEWS) {
        expect(definition.icon).not.toBe("");
        expect(definition.description).not.toBe("");
        expect(definition.name).not.toBe("");
      }
    });
  });

  it("names Custom when the sort drifts from the view, with the pencil icon", async () => {
    const [major] = await viewsOf(ALL_FACETS);
    const { result } = await renderStrip(major?.filter ?? EMPTY_EVENT_FILTER, {
      group: major?.group,
      sort: [{ direction: "desc", key: "count" }],
    });

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("Custom");
    });

    expect(result.current.facets[0]?.icon).toMatchObject({
      props: { name: CUSTOM_VIEW_ICON },
    });
    expect(result.current.menu.value).toStrictEqual([]);
  });

  it("lists each view with its icon", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(
      () =>
        useViewStrip({
          ...useViews({ facets: ALL_FACETS }),
          facets: ALL_FACETS,
        }),
      {
        wrapper,
      },
    );

    expect(result.current.menu.items.map((item) => item.label)).toStrictEqual([
      "Aspects",
      "Lunar",
      "All Events",
    ]);
  });
});
