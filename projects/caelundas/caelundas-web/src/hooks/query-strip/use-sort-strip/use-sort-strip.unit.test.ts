import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { CATALOG } from "../../../../testing/metrics/metric-catalog";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { TAG_SORT_PARENT } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";

import { useSortLabels } from "./hooks/use-sort-labels/use-sort-labels";
import { useSortStrip } from "./use-sort-strip";

import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

const FIELDS = createEventGroupFields([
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
]);
const NAME_ASC: GroupSort = { direction: "asc", key: "name" };
const COUNT_DESC: GroupSort = { direction: "desc", key: "count" };
const IN_SIMPLE: GroupSort = { direction: "asc", key: "tag", tag: "simple" };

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
      const items = createSortItems(FIELDS);

      expect(items.map((item) => item.value)).toStrictEqual([
        "order",
        "name",
        "count",
        "first",
        "start",
        "end",
        "duration",
      ]);
      expect(items[0]?.label).toBe("Tag");
      expect(items[0]?.children?.map((item) => item.value)).toStrictEqual([
        "by:tag:aspect",
        "by:tag:body",
      ]);
    });

    it("draws an icon beside each key, only the tag order holding roots", () => {
      for (const item of createSortItems(FIELDS).slice(1, 7)) {
        expect(item.icon).toBeDefined();
        expect(item.children).toBeUndefined();
      }

      expect(createSortItems(FIELDS)[0]?.icon).toBeDefined();
    });

    it("holds the roots under an own Tag row where the tag order is not offered", () => {
      const items = createSortItems(FIELDS, ["name"]);

      expect(items.map((item) => item.value)).toStrictEqual([
        "name",
        TAG_SORT_PARENT,
      ]);
      expect(items[1]?.children).toHaveLength(2);
      expect(isSortChoice({ label: "Tag", value: TAG_SORT_PARENT })).toBe(
        false,
      );
      expect(isSortChoice({ label: "Name", value: "name" })).toBe(true);
    });

    it("leaves out a tag that is not sortable, and cannot tick a folder", () => {
      const fields = createEventGroupFields([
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
      const aspect = createSortItems(fields)[0]?.children?.find(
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
      const aspect = createSortItems(FIELDS)[0]?.children?.find(
        (item) => item.value === "by:tag:aspect",
      );

      expect(aspect?.children?.map((child) => child.value)).toStrictEqual([
        "by:simple",
      ]);
      expect(aspect?.children?.[0]?.children).toBeUndefined();
    });

    it("offers no derived field, which has no tags to rank by", () => {
      expect(createSortItems([])).toHaveLength(7);
      expect(
        JSON.stringify(createSortItems(FIELDS).map((item) => item.value)),
      ).not.toContain("by:month");
    });
  });

  describe("createKeyItems", () => {
    it("offers every key, or only those asked", () => {
      expect(createKeyItems(["name"]).map((item) => item.value)).toStrictEqual([
        "name",
      ]);
      expect(createKeyItems().length).toBeGreaterThan(1);
    });
  });

  describe("toSortValue", () => {
    it("ticks each sort's key, or the tag with a prefix", () => {
      expect(toSortValue([NAME_ASC, COUNT_DESC, IN_SIMPLE])).toStrictEqual([
        "name",
        "count",
        "by:simple",
      ]);
      expect(toSortValue([])).toStrictEqual([]);
      expect(toSortValue([{ direction: "asc", key: "tag" }])).toStrictEqual([
        "by:",
      ]);
    });
  });

  describe("toSorts", () => {
    it("adds a sort ticked in the list after the others, ascending", () => {
      expect(toSorts(["name", "count"], [NAME_ASC])).toStrictEqual([
        NAME_ASC,
        { direction: "asc", key: "count" },
      ]);
      expect(toSorts(["name", "by:simple"], [NAME_ASC])).toStrictEqual([
        NAME_ASC,
        IN_SIMPLE,
      ]);
    });

    it("keeps the place and direction of a sort still ticked", () => {
      expect(toSorts(["name", "count"], [COUNT_DESC, NAME_ASC])).toStrictEqual([
        COUNT_DESC,
        NAME_ASC,
      ]);
    });

    it("takes out a sort that is cleared, and gives none when none are left", () => {
      expect(toSorts(["name"], [NAME_ASC, COUNT_DESC])).toStrictEqual([
        NAME_ASC,
      ]);
      expect(toSorts([], [NAME_ASC])).toBeUndefined();
    });

    it("ignores a stale value", () => {
      expect(toSorts(["narnia"], [])).toBeUndefined();
      expect(toSorts(["narnia", "name"], [])).toStrictEqual([NAME_ASC]);
    });
  });

  describe("metric sorts", () => {
    const BY_SPANS: GroupSort = {
      direction: "asc",
      key: "metric",
      metric: "progressive-events",
    };

    it("offers the tag order, the name, then a row for each metric", () => {
      const items = createMetricSortItems(
        ["events", "progressive-events", "unknown-slug"],
        CATALOG.bySlug,
      );

      expect(items.map((item) => item.value)).toStrictEqual([
        "order",
        "name",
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
      expect(toSortValue([{ direction: "asc", key: "metric" }])).toStrictEqual([
        "metric:",
      ]);
      expect(toSorts(["metric:progressive-events"], [])).toStrictEqual([
        BY_SPANS,
      ]);
    });

    it("keeps a metric sort's direction, and ignores a metric that is not a slug", () => {
      const descending: GroupSort = { ...BY_SPANS, direction: "desc" };

      expect(
        toSorts(["metric:progressive-events", "name"], [descending]),
      ).toStrictEqual([descending, NAME_ASC]);
      expect(toSorts(["metric:Not A Slug"], [])).toBeUndefined();
    });

    it("names the sort and draws the icon of its metric", () => {
      expect(labelSortChip(BY_SPANS, FIELDS, CATALOG.bySlug)).toBe(
        "Progressive events",
      );
      expect(
        labelSortChip(
          { direction: "asc", key: "metric" },
          FIELDS,
          CATALOG.bySlug,
        ),
      ).toBe("Metric");
      expect(getSortChipIcon(BY_SPANS, FIELDS, CATALOG.bySlug)).toBeDefined();
      expect(
        getSortChipIcon(
          { direction: "asc", key: "metric" },
          FIELDS,
          CATALOG.bySlug,
        ),
      ).toBeUndefined();
    });

    it("reads a metric sort written with an old name as its slug", () => {
      expect(toSorts(["metric:SPANS"], [])).toStrictEqual([BY_SPANS]);
    });

    it("names a metric sort of a metric the catalog lacks plainly", () => {
      const unknown: GroupSort = { ...BY_SPANS, metric: "unknown-slug" };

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
        fields: FIELDS,
        metrics: ["progressive-events"],
      };

      expect(
        createLayoutSortItems("totals", context, CATALOG).map(
          (item) => item.value,
        ),
      ).toStrictEqual(["order", "name", "metric:progressive-events"]);
      expect(
        createLayoutSortItems("timeline", context, CATALOG).map(
          (item) => item.value,
        ),
      ).toContain("count");
      expect(
        createLayoutSortItems(
          "table",
          { ...context, columns: ["name"] },
          CATALOG,
        ).map((item) => item.value),
      ).not.toContain("first");
    });
  });

  describe("replaceSortAt", () => {
    const SORTS: GroupSort[] = [
      { direction: "desc", key: "name" },
      { direction: "asc", key: "count" },
    ];

    it("puts the picked sort in the chip's place, keeping its direction", () => {
      expect(replaceSortAt(SORTS, 0, "start")).toStrictEqual([
        { direction: "desc", key: "start" },
        { direction: "asc", key: "count" },
      ]);
    });

    it("moves a sort another chip holds, leaving no copy", () => {
      expect(replaceSortAt(SORTS, 1, "name")).toStrictEqual([
        { direction: "asc", key: "name" },
      ]);
      expect(replaceSortAt(SORTS, 0, "count")).toStrictEqual([
        { direction: "desc", key: "count" },
      ]);
    });

    it("replaces with a tag sort, and leaves the sorts for a stale value", () => {
      expect(replaceSortAt(SORTS, 0, "by:major")[0]).toStrictEqual({
        direction: "desc",
        key: "tag",
        tag: "major",
      });
      expect(replaceSortAt(SORTS, 0, "nonsense")).toStrictEqual(SORTS);
    });
  });

  describe("flipSortAt", () => {
    it("turns only the sort at the index the other way round", () => {
      expect(flipSortAt([NAME_ASC, COUNT_DESC], 1)).toStrictEqual([
        NAME_ASC,
        { direction: "asc", key: "count" },
      ]);
      expect(flipSortAt([NAME_ASC], 0)).toStrictEqual([
        { direction: "desc", key: "name" },
      ]);
    });
  });
});
