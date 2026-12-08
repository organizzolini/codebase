import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { CATALOG } from "../../../../testing/metrics/metric-catalog";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { TAG_SORT_PARENT } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";
import { useFacetTree } from "../../query/use-facet-tree/use-facet-tree";

import { useSortLabels } from "./hooks/use-sort-labels/use-sort-labels";
import { useSortStrip } from "./use-sort-strip";

import type {
  EventSortLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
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
        path: "Simple",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Simple / Major",
      }),
    ],
  }),
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({ count: 1, depth: 1, id: "sun", name: "Sun", path: "Sun" }),
    ],
  }),
];
const FIELDS = createEventGroupFields(FACETS);
const TAGS = toTags(FACETS);
const NAME_ASC: EventSortLevelInput = { sortDirection: "ASC", sortKey: "NAME" };
const COUNT_DESC: EventSortLevelInput = {
  sortDirection: "DESC",
  sortKey: "COUNT",
};
const IN_SIMPLE: EventSortLevelInput = {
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
} = renderHook(() => useSortStrip()).result.current;
const { getSortChipIcon, labelSortChip } = renderHook(() => useSortLabels())
  .result.current;

describe(useSortStrip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortStrip());

    expect(result.current).toStrictEqual({
      createKeyItems: expect.any(Function),
      createLayoutSortItems: expect.any(Function),
      createMetricSortItems: expect.any(Function),
      createSortChipActions: expect.any(Function),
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
        "NAME",
        "COUNT",
        "START",
        "END",
        "DURATION",
      ]);
      expect(items[0]?.label).toBe("Tag");
      expect(items[0]?.children?.map((item) => item.value)).toStrictEqual([
        "by:tag:aspect",
        "by:tag:body",
      ]);
    });

    it("draws an icon beside each key, only the tag order holding roots", () => {
      for (const item of createSortItems(TAGS).slice(1, 7)) {
        expect(item.icon).toBeDefined();
        expect(item.children).toBeUndefined();
      }

      expect(createSortItems(TAGS)[0]?.icon).toBeDefined();
    });

    it("holds the roots under an own Tag row where the tag order is not offered", () => {
      const items = createSortItems(TAGS, ["NAME"]);

      expect(items.map((item) => item.value)).toStrictEqual([
        "NAME",
        TAG_SORT_PARENT,
      ]);
      expect(items[1]?.children).toHaveLength(2);
      expect(isSortChoice({ label: "Tag", value: TAG_SORT_PARENT })).toBe(
        false,
      );
      expect(isSortChoice({ label: "Name", value: "NAME" })).toBe(true);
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
              path: "Simple",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "major",
              name: "Major",
              path: "Simple / Major",
            }),
            facetValue({
              count: 1,
              depth: 3,
              id: "square",
              name: "Square",
              path: "Simple / Major / Square",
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
      expect(createSortItems([])).toHaveLength(6);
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
    const BY_SPANS: EventSortLevelInput = {
      metric: "progressive-events",
      sortDirection: "ASC",
      sortKey: "METRIC",
    };

    it("offers the tag order, the name, then a row for each metric", () => {
      const items = createMetricSortItems(
        ["events", "progressive-events", "unknown-slug"],
        CATALOG.bySlug,
      );

      expect(items.map((item) => item.value)).toStrictEqual([
        "ORDER",
        "NAME",
        "metric:events",
        "metric:progressive-events",
      ]);
      expect(items[3]?.label).toBe("Progressive events");
      expect(items[3]?.description).toBe("By each group's progressive events.");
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
      const descending: EventSortLevelInput = {
        ...BY_SPANS,
        sortDirection: "DESC",
      };

      expect(
        toSorts(["metric:progressive-events", "NAME"], [descending]),
      ).toStrictEqual([descending, NAME_ASC]);
      expect(toSorts(["metric:Not A Slug"], [])).toStrictEqual([]);
    });

    it("names the sort and draws the icon of its metric", () => {
      expect(labelSortChip(BY_SPANS, FIELDS, CATALOG.bySlug)).toBe(
        "Progressive events",
      );
      expect(
        labelSortChip(
          { sortDirection: "ASC", sortKey: "METRIC" },
          FIELDS,
          CATALOG.bySlug,
        ),
      ).toBe("Metric");
      expect(getSortChipIcon(BY_SPANS, FIELDS, CATALOG.bySlug)).toBeDefined();
      expect(
        getSortChipIcon(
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
      const unknown: EventSortLevelInput = {
        ...BY_SPANS,
        metric: "unknown-slug",
      };

      expect(labelSortChip(unknown, FIELDS, CATALOG.bySlug)).toBe("Metric");
      expect(getSortChipIcon(unknown, FIELDS, CATALOG.bySlug)).toBeUndefined();
    });

    it("names and draws the other sorts as before", () => {
      expect(labelSortChip(NAME_ASC, FIELDS, CATALOG.bySlug)).toBe("Name");
      expect(getSortChipIcon(NAME_ASC, FIELDS, CATALOG.bySlug)).toBeDefined();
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
      ).toStrictEqual(["ORDER", "NAME", "metric:progressive-events"]);
      expect(
        createLayoutSortItems("timeline", context, CATALOG).map(
          (item) => item.value,
        ),
      ).toContain("COUNT");
      expect(
        createLayoutSortItems(
          "table",
          { ...context, columns: ["name"] },
          CATALOG,
        ).map((item) => item.value),
      ).not.toContain("START");
    });
  });

  describe("replaceSortAt", () => {
    const SORTS: EventSortLevelInput[] = [
      { sortDirection: "DESC", sortKey: "NAME" },
      { sortDirection: "ASC", sortKey: "COUNT" },
    ];

    it("puts the picked sort in the chip's place, keeping its direction", () => {
      expect(replaceSortAt(SORTS, 0, "START")).toStrictEqual([
        { sortDirection: "DESC", sortKey: "START" },
        { sortDirection: "ASC", sortKey: "COUNT" },
      ]);
    });

    it("moves a sort another chip holds, leaving no copy", () => {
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
