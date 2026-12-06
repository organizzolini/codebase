import { createElement } from "react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { filterGroup } from "../../../../../../testing/event-filters";
import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import {
  CUSTOM_VIEW_ICON,
  VIEWS,
} from "../../../../../components/querying/query-bar/components/view-strip/view-strip.constants";
import { TagIcon } from "../../../../../components/tags/tag-icon/tag-icon";

import {
  deriveViewStrip,
  findActiveViewId,
  getViewSelection,
  listViewChoices,
  resolveViews,
  toLinkedSelection,
} from "./use-view-strip.utilities";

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

describe("view-strip utilities", () => {
  describe(resolveViews, () => {
    const views = resolveViews(FACETS);

    it("keeps the views whose tags the data has, then All Events", () => {
      expect(views.map((view) => view.id)).toStrictEqual([
        "major-aspects",
        "lunar-phases",
        "all-events",
      ]);
    });

    it("filters to the tag, groups by its children and sorts by its order", () => {
      expect(views[0]).toMatchObject({
        filter: {
          rules: [
            { operator: "is_any_of", path: ["tag:aspect"], value: ["major"] },
          ],
        },
        group: [{ field: "tag:aspect", parent: "major" }],
        sort: [{ direction: "asc", key: "tag", tag: "major" }],
      });
    });

    it("leaves All Events with no filter, grouping or sort", () => {
      expect(views.at(-1)).toMatchObject({
        filter: EMPTY_EVENT_FILTER,
        group: undefined,
        sort: undefined,
      });
    });

    it("offers only All Events when the data has no tags", () => {
      expect(resolveViews([]).map((view) => view.id)).toStrictEqual([
        "all-events",
      ]);
    });

    it("leaves out a view whose roots the data has but whose tags it lacks", () => {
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
      const resolved = resolveViews(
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

    it("groups and sorts by a root's own tags when the view names no path", () => {
      const resolved = resolveViews([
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
              id: "sun",
              name: "Sun",
              path: "Sun",
            }),
          ],
        }),
      ]);
      const [signs] = resolved;

      expect(signs?.id).toBe("body-signs");
      expect(signs?.filter).toMatchObject({
        rules: [
          { operator: "is_any_of", path: ["tag:zodiac"], value: ["full"] },
        ],
      });
      expect(signs?.group).toStrictEqual([
        { field: "tag:zodiac", tags: ["aries"] },
        { field: "tag:body" },
      ]);
    });

    it("joins the paths of a root as alternatives, one rule each, never in one rule", () => {
      const resolved = resolveViews([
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
      const daily = resolved.find((view) => view.id === "daily-cycles");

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

  describe(listViewChoices, () => {
    it("lists each view with its icon", () => {
      expect(listViewChoices(resolveViews(FACETS))).toMatchObject([
        { icon: "triangle", id: "major-aspects", label: "Major Aspects" },
        { icon: "moon", id: "lunar-phases", label: "Lunar Phases" },
        { icon: "layers", id: "all-events", label: "All Events" },
      ]);
    });
  });

  describe(findActiveViewId, () => {
    const views = resolveViews(FACETS);
    const [major] = views;

    it("names the view the filter, group and sort all match", () => {
      expect(
        findActiveViewId(views, {
          filter: major?.filter ?? EMPTY_EVENT_FILTER,
          group: major?.group,
          sort: major?.sort,
        }),
      ).toBe("major-aspects");
    });

    it("names All Events for no filter, grouping or sort", () => {
      expect(
        findActiveViewId(views, {
          filter: EMPTY_EVENT_FILTER,
          group: undefined,
          sort: undefined,
        }),
      ).toBe("all-events");
    });

    it("names Custom once the group or sort drifts from the view", () => {
      expect(
        findActiveViewId(views, {
          filter: major?.filter ?? EMPTY_EVENT_FILTER,
          group: undefined,
          sort: major?.sort,
        }),
      ).toBe("custom");
      expect(
        findActiveViewId(views, {
          filter: major?.filter ?? EMPTY_EVENT_FILTER,
          group: major?.group,
          sort: [{ direction: "desc", key: "tag", tag: "major" }],
        }),
      ).toBe("custom");
    });
  });

  describe(getViewSelection, () => {
    const views = resolveViews(FACETS);

    it("gives the three parts a view writes, and nothing for a view the data lacks", () => {
      expect(getViewSelection(views, "lunar-phases")).toMatchObject({
        group: [{ field: "tag:lunar", parent: "monthly" }],
      });
      expect(getViewSelection(views, "retired")).toBeUndefined();
      expect(getViewSelection(views, undefined)).toBeUndefined();
    });
  });

  describe(toLinkedSelection, () => {
    const effectiveFilter = filterGroup("and");

    it("falls back to the opening filter, and leaves the default grouping and no sort as none", () => {
      expect(
        toLinkedSelection({
          effectiveFilter,
          filter: undefined,
          grouping: [{ field: "year" }],
          isDefaultGrouping: true,
          sort: undefined,
        }),
      ).toStrictEqual({
        filter: effectiveFilter,
        group: undefined,
        sort: undefined,
      });
    });

    it("keeps the link's filter, grouping and sort", () => {
      const filter = filterGroup("or");

      expect(
        toLinkedSelection({
          effectiveFilter,
          filter,
          grouping: [{ field: "year" }],
          isDefaultGrouping: false,
          sort: [{ direction: "asc", key: "name" }],
        }),
      ).toStrictEqual({
        filter,
        group: [{ field: "year" }],
        sort: [{ direction: "asc", key: "name" }],
      });
    });
  });

  describe(deriveViewStrip, () => {
    const views = resolveViews(FACETS);
    const [first] = views;
    const link = {
      effectiveFilter: EMPTY_EVENT_FILTER,
      filter: first?.filter,
      grouping: first?.group ?? [],
      isDefaultGrouping: first?.group === undefined,
      sort: first?.sort,
    };

    const itemsOf = (): unknown[] =>
      listViewChoices(views).map((choice) => ({
        description: choice.description,
        icon: createElement(TagIcon, { name: choice.icon }),
        label: choice.label,
        value: choice.id,
      }));
    const activeOf = (candidate: typeof link): string =>
      findActiveViewId(views, toLinkedSelection(candidate));

    it("names the view the link matches, with its icon, and ticks it", () => {
      expect(deriveViewStrip(views, activeOf(link))).toStrictEqual({
        active: first?.name,
        activeIcon: first?.icon,
        items: itemsOf(),
        value: [first?.id],
      });
    });

    it("names Custom when the link matches none, with the pencil icon and nothing ticked", () => {
      expect(
        deriveViewStrip(
          views,
          activeOf({ ...link, sort: [{ direction: "desc", key: "count" }] }),
        ),
      ).toStrictEqual({
        active: "Custom",
        activeIcon: CUSTOM_VIEW_ICON,
        items: itemsOf(),
        value: [],
      });
    });
  });
});
