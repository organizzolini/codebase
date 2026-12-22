import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { CATALOG } from "../../../../../../../../../testing/metrics/metric-catalog";
import { useFacetTree } from "../../../../../../hooks/use-facet-tree/use-facet-tree";
import { createEventGroupFields } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  METRICS_PARENT,
  TAG_SORT_PARENT,
} from "../../../../sort-strip.constants";
import { useSortLabels } from "../use-sort-facets/hooks/use-sort-labels/use-sort-labels";

import { useSortLevels } from "./use-sort-levels";

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { QuerySortLevel } from "../../../../sort-strip.types";
import type { CascaderNode } from "@codebase/presentation";

/**
 * The sort menu's tag rows for facets.
 */
function toTags(facets: FacetFieldsFragment[]): CascaderNode[] {
  return renderHook(() => useFacetTree({ capability: "sort", facets })).result
    .current.items;
}

const FACETS = [
  facet({
    id: "aspect",
    name: "Aspect",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "simple",
        name: "Simple",
        names: ["Simple"],
        path: "simple",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        names: ["Simple", "Major"],
        path: "simple_major",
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
        names: ["Sun"],
        path: "sun",
      }),
    ],
  }),
];
const FIELDS = createEventGroupFields(FACETS);
const TAGS = toTags(FACETS);
const NAME_ASC: QuerySortLevel = { sortDirection: "ASC", sortKey: "NAME" };
const COUNT_DESC: QuerySortLevel = {
  sortDirection: "DESC",
  sortKey: "COUNT",
};
const IN_SIMPLE: QuerySortLevel = {
  sortDirection: "ASC",
  sortKey: "TAG",
  tag: "simple",
};

const {
  createKeyItems,
  createLayoutSortItems,
  createMetricSortItems,
  createSortItems,
  flipSortAt,
  isSortChoice,
  replaceSortAt,
  toSorts,
  toSortValue,
} = renderHook(() => useSortLevels()).result.current;
const { getSortFacetIcon, labelSortFacet } = renderHook(() => useSortLabels())
  .result.current;

describe(useSortLevels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortLevels());

    expect(result.current).toStrictEqual({
      createKeyItems: expect.any(Function),
      createLayoutSortItems: expect.any(Function),
      createMetricSortItems: expect.any(Function),
      createSortFacetActions: expect.any(Function),
      createSortItems: expect.any(Function),
      flipSortAt: expect.any(Function),
      isSortChoice: expect.any(Function),
      replaceSortAt: expect.any(Function),
      toSorts: expect.any(Function),
      toSortValue: expect.any(Function),
    });
  });

  describe("createSortItems", () => {
    it("offers the keys first, the tag order holding each tag root", () => {
      const items = createSortItems(TAGS);

      expect(items.map((item) => item.value)).toStrictEqual([
        "ORDER",
        METRICS_PARENT,
      ]);
      expect(items[1]?.children?.map((item) => item.value)).toStrictEqual([
        "NAME",
        "COUNT",
        "DURATION",
        "START",
        "END",
      ]);
      expect(items[0]?.label).toBe("Tag order");
      expect(items[0]?.children?.map((item) => item.value)).toStrictEqual([
        "by:tag:aspect",
        "by:tag:body",
      ]);
    });

    it("draws an icon beside each key, only the tag order holding roots", () => {
      for (const item of createSortItems(TAGS)[1]?.children ?? []) {
        expect(item.icon).toBeDefined();
        expect(item.children).toBeUndefined();
      }

      expect(createSortItems(TAGS)[0]?.icon).toBeDefined();
    });

    it("holds the roots under an own Tag row where the tag order is not offered", () => {
      const items = createSortItems(TAGS, ["NAME"]);

      expect(items.map((item) => item.value)).toStrictEqual([
        TAG_SORT_PARENT,
        METRICS_PARENT,
      ]);
      expect(items[0]?.children).toHaveLength(2);
      expect(items[1]?.children?.map((item) => item.value)).toStrictEqual([
        "NAME",
      ]);
      expect(isSortChoice({ label: "Tag", value: TAG_SORT_PARENT })).toBe(
        false,
      );
      expect(isSortChoice({ label: "Name", value: "NAME" })).toBe(true);
    });

    it("cannot tick the Metrics row, which only opens its keys", () => {
      const metrics = createSortItems(TAGS)[1];

      expect(metrics?.label).toBe("Metrics");
      expect(metrics?.data).toStrictEqual({ folder: true, plain: true });
      expect(isSortChoice(metrics ?? { label: "", value: "" })).toBe(false);
    });

    it("leaves out a tag that is not sortable, and cannot tick a folder", () => {
      const tags = toTags([
        facet({
          id: "aspect",
          name: "Aspect",
          values: [
            facetValue({
              count: 2,
              depth: 1,
              id: "simple",
              isSortable: false,
              name: "Simple",
              names: ["Simple"],
              path: "simple",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "major",
              name: "Major",
              names: ["Simple", "Major"],
              path: "simple_major",
            }),
            facetValue({
              count: 1,
              depth: 3,
              id: "square",
              name: "Square",
              names: ["Simple", "Major", "Square"],
              path: "simple_major_square",
            }),
          ],
        }),
      ]);
      const aspect = createSortItems(tags)[0]?.children?.find(
        (item) => item.value === "by:tag:aspect",
      );
      const [simple] = aspect?.children ?? [];

      expect(simple?.value).toBe("by:simple");
      expect(isSortChoice(simple ?? { label: "", value: "" })).toBe(false);
      expect(simple?.children?.map((item) => item.value)).toStrictEqual([
        "by:major",
      ]);
    });

    it("prefixes each tag and the tags beneath it, so none is taken for a key", () => {
      const aspect = createSortItems(TAGS)[0]?.children?.find(
        (item) => item.value === "by:tag:aspect",
      );

      expect(aspect?.children?.map((child) => child.value)).toStrictEqual([
        "by:simple",
      ]);
      expect(aspect?.children?.[0]?.children).toBeUndefined();
    });

    it("offers no derived field, which has no tags to rank by", () => {
      expect(createSortItems([]).map((item) => item.value)).toStrictEqual([
        "ORDER",
        METRICS_PARENT,
      ]);
      expect(
        JSON.stringify(createSortItems(TAGS).map((item) => item.value)),
      ).not.toContain("by:month");
    });
  });

  describe("createKeyItems", () => {
    it("offers every key, or only those asked", () => {
      expect(createKeyItems(["NAME"]).map((item) => item.value)).toStrictEqual([
        "NAME",
      ]);
      expect(createKeyItems().length).toBeGreaterThan(1);
    });
  });

  describe("toSortValue", () => {
    it("ticks each sort's key, or the tag with a prefix", () => {
      expect(toSortValue([NAME_ASC, COUNT_DESC, IN_SIMPLE])).toStrictEqual([
        "NAME",
        "COUNT",
        "by:simple",
      ]);
      expect(toSortValue([])).toStrictEqual([]);
      expect(
        toSortValue([{ sortDirection: "ASC", sortKey: "TAG" }]),
      ).toStrictEqual(["by:"]);
    });
  });

  describe("toSorts", () => {
    it("adds a sort ticked in the list after the others, ascending", () => {
      expect(toSorts(["NAME", "COUNT"], [NAME_ASC])).toStrictEqual([
        NAME_ASC,
        { sortDirection: "ASC", sortKey: "COUNT" },
      ]);
      expect(toSorts(["NAME", "by:simple"], [NAME_ASC])).toStrictEqual([
        NAME_ASC,
        IN_SIMPLE,
      ]);
    });

    it("keeps the place and direction of a sort still ticked", () => {
      expect(toSorts(["NAME", "COUNT"], [COUNT_DESC, NAME_ASC])).toStrictEqual([
        COUNT_DESC,
        NAME_ASC,
      ]);
    });

    it("takes out a sort that is cleared, and gives none when none are left", () => {
      expect(toSorts(["NAME"], [NAME_ASC, COUNT_DESC])).toStrictEqual([
        NAME_ASC,
      ]);
      expect(toSorts([], [NAME_ASC])).toStrictEqual([]);
    });

    it("ignores a stale value", () => {
      expect(toSorts(["narnia"], [])).toStrictEqual([]);
      expect(toSorts(["narnia", "NAME"], [])).toStrictEqual([NAME_ASC]);
    });
  });

  describe("metric sorts", () => {
    const BY_SPANS: QuerySortLevel = {
      metric: "progressive-events",
      sortDirection: "ASC",
      sortKey: "METRIC",
    };

    it("offers the tag order, then the name and each metric beneath Metrics", () => {
      const items = createMetricSortItems(
        ["events", "progressive-events", "unknown-slug"],
        CATALOG.bySlug,
      );

      const [, metrics] = items;

      expect(items.map((item) => item.value)).toStrictEqual([
        "ORDER",
        METRICS_PARENT,
      ]);
      expect(metrics?.children?.map((item) => item.value)).toStrictEqual([
        "NAME",
        "metric:events",
        "metric:progressive-events",
      ]);
      expect(metrics?.children?.[2]?.label).toBe("Progressive events");
      expect(metrics?.children?.[2]?.description).toBe(
        "By each group's progressive events.",
      );
    });

    it("ticks a metric sort by its own value, and reads it back, ascending", () => {
      expect(toSortValue([BY_SPANS])).toStrictEqual([
        "metric:progressive-events",
      ]);
      expect(
        toSortValue([{ sortDirection: "ASC", sortKey: "METRIC" }]),
      ).toStrictEqual(["metric:"]);
      expect(toSorts(["metric:progressive-events"], [])).toStrictEqual([
        BY_SPANS,
      ]);
    });

    it("keeps a metric sort's direction, and ignores a metric that is not a slug", () => {
      const descending: QuerySortLevel = {
        ...BY_SPANS,
        sortDirection: "DESC",
      };

      expect(
        toSorts(["metric:progressive-events", "NAME"], [descending]),
      ).toStrictEqual([descending, NAME_ASC]);
      expect(toSorts(["metric:Not A Slug"], [])).toStrictEqual([]);
    });

    it("names the sort and draws the icon of its metric", () => {
      expect(labelSortFacet(BY_SPANS, FIELDS, CATALOG.bySlug)).toBe(
        "Progressive events",
      );
      expect(
        labelSortFacet(
          { sortDirection: "ASC", sortKey: "METRIC" },
          FIELDS,
          CATALOG.bySlug,
        ),
      ).toBe("Metric");
      expect(getSortFacetIcon(BY_SPANS, FIELDS, CATALOG.bySlug)).toBeDefined();
      expect(
        getSortFacetIcon(
          { sortDirection: "ASC", sortKey: "METRIC" },
          FIELDS,
          CATALOG.bySlug,
        ),
      ).toBeUndefined();
    });

    it("reads a metric sort written with an old name as its slug", () => {
      expect(toSorts(["metric:SPANS"], [])).toStrictEqual([BY_SPANS]);
    });

    it("names a metric sort of a metric the catalog lacks plainly", () => {
      const unknown: QuerySortLevel = {
        ...BY_SPANS,
        metric: "unknown-slug",
      };

      expect(labelSortFacet(unknown, FIELDS, CATALOG.bySlug)).toBe("Metric");
      expect(getSortFacetIcon(unknown, FIELDS, CATALOG.bySlug)).toBeUndefined();
    });

    it("names and draws the other sorts as before", () => {
      expect(labelSortFacet(NAME_ASC, FIELDS, CATALOG.bySlug)).toBe("Name");
      expect(getSortFacetIcon(NAME_ASC, FIELDS, CATALOG.bySlug)).toBeDefined();
    });

    it("offers a view its own sorts", () => {
      const context = {
        columns: undefined,
        metrics: ["progressive-events"],
        tags: TAGS,
      };

      expect(
        createLayoutSortItems("totals", context, CATALOG).map(
          (item) => item.value,
        ),
      ).toStrictEqual(["ORDER", METRICS_PARENT]);
      expect(
        createLayoutSortItems("totals", context, CATALOG)[1]?.children?.map(
          (item) => item.value,
        ),
      ).toStrictEqual(["NAME", "metric:progressive-events"]);
      expect(
        createLayoutSortItems("timeline", context, CATALOG)[1]?.children?.map(
          (item) => item.value,
        ),
      ).toContain("COUNT");
      expect(
        createLayoutSortItems(
          "table",
          { ...context, columns: ["name"] },
          CATALOG,
        )[1]?.children?.map((item) => item.value),
      ).not.toContain("START");
    });
  });

  describe("createLayoutSortItems on the charts", () => {
    it("offers only the charted metrics when no slugs are given", () => {
      const catalog = {
        ...CATALOG,
        defaults: { ...CATALOG.defaults, charts: ["first-start", "events"] },
      };
      const context = { columns: undefined, metrics: undefined, tags: TAGS };

      expect(
        createLayoutSortItems("charts", context, catalog)[1]?.children?.map(
          (item) => item.value,
        ),
      ).toStrictEqual(["NAME", "metric:events"]);
    });
  });

  describe("replaceSortAt", () => {
    const SORTS: QuerySortLevel[] = [
      { sortDirection: "DESC", sortKey: "NAME" },
      { sortDirection: "ASC", sortKey: "COUNT" },
    ];

    it("puts the picked sort in the facet's place, keeping its direction", () => {
      expect(replaceSortAt(SORTS, 0, "START")).toStrictEqual([
        { sortDirection: "DESC", sortKey: "START" },
        { sortDirection: "ASC", sortKey: "COUNT" },
      ]);
    });

    it("moves a sort another facet holds, leaving no copy", () => {
      expect(replaceSortAt(SORTS, 1, "NAME")).toStrictEqual([
        { sortDirection: "ASC", sortKey: "NAME" },
      ]);
      expect(replaceSortAt(SORTS, 0, "COUNT")).toStrictEqual([
        { sortDirection: "DESC", sortKey: "COUNT" },
      ]);
    });

    it("replaces with a tag sort, and leaves the sorts for a stale value", () => {
      expect(replaceSortAt(SORTS, 0, "by:major")[0]).toStrictEqual({
        sortDirection: "DESC",
        sortKey: "TAG",
        tag: "major",
      });
      expect(replaceSortAt(SORTS, 0, "nonsense")).toStrictEqual(SORTS);
    });
  });

  describe("flipSortAt", () => {
    it("turns only the sort at the index the other way round", () => {
      expect(flipSortAt([NAME_ASC, COUNT_DESC], 1)).toStrictEqual([
        NAME_ASC,
        { sortDirection: "ASC", sortKey: "COUNT" },
      ]);
      expect(flipSortAt([NAME_ASC], 0)).toStrictEqual([
        { sortDirection: "DESC", sortKey: "NAME" },
      ]);
    });
  });
});
