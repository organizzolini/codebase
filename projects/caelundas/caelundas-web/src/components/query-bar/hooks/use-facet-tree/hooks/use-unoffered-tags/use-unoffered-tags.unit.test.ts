import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useUnofferedTags } from "./use-unoffered-tags";

import type { EventFilterQuery } from "../../../../components/filter-strip/hooks/use-filter-query/event-filters.types";

const {
  cleanColumns,
  cleanFilter,
  cleanGrouping,
  cleanSorts,
  dropUnofferedTags,
} = renderHook(() => useUnofferedTags()).result.current;

const FIELDS = createEventGroupFields([
  facet({
    id: "root",
    isSelectable: false,
    name: "Root",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "hidden",
        isFilterable: false,
        isGroupable: false,
        isSelectable: false,
        isSortable: false,
        name: "Hidden",
        path: "Hidden",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "shown",
        name: "Shown",
        path: "Shown",
      }),
    ],
  }),
]);
const NONE = new Set<string>();
const HIDDEN = new Set(["hidden"]);

/** A one-rule filter picking the given values. */
function filterOf(...values: string[]): EventFilterQuery {
  return {
    combinator: "and",
    id: "root",
    rules: [
      {
        field: "tag:root",
        id: "rule",
        operator: "is_any_of",
        type: "rule",
        value: values,
      },
    ],
    type: "group",
  } as unknown as EventFilterQuery;
}

describe(useUnofferedTags, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useUnofferedTags());

    expect(result.current).toStrictEqual({
      cleanColumns: expect.any(Function),
      cleanFilter: expect.any(Function),
      cleanGrouping: expect.any(Function),
      cleanSorts: expect.any(Function),
      dropUnofferedTags: expect.any(Function),
    });
  });

  describe(cleanFilter, () => {
    it("drops an unoffered pick and keeps the others", () => {
      expect(cleanFilter(filterOf("hidden", "shown"), HIDDEN)).toStrictEqual(
        filterOf("shown"),
      );
    });

    it("drops a rule left with no pick, and a group left with no rule", () => {
      const nested = {
        ...filterOf("shown"),
        rules: [{ ...filterOf("hidden"), id: "inner" }],
      } as unknown as EventFilterQuery;

      expect(cleanFilter(filterOf("hidden"), HIDDEN)?.rules).toStrictEqual([]);
      expect(cleanFilter(nested, HIDDEN)?.rules).toStrictEqual([]);
    });

    it("returns the same filter when nothing was left out, and for no filter", () => {
      const filter = filterOf("shown");

      expect(cleanFilter(filter, HIDDEN)).toBe(filter);
      expect(cleanFilter(filter, NONE)).toBe(filter);
      expect(cleanFilter(undefined, HIDDEN)).toBeUndefined();
    });
  });

  describe(cleanGrouping, () => {
    it("drops the levels that name an unoffered tag or root, and its picks", () => {
      expect(
        cleanGrouping(
          [
            { field: "tag:root", parent: "hidden" },
            { field: "tag:root", tags: ["hidden"] },
            { field: "tag:root", tags: ["hidden", "shown"] },
            { field: "tag:hidden" },
            { field: "day" },
          ],
          HIDDEN,
        ),
      ).toStrictEqual([
        { field: "tag:root", tags: ["shown"] },
        { field: "tag:hidden" },
        { field: "day" },
      ]);
    });

    it("returns the same grouping when nothing was left out", () => {
      const grouping = [
        { field: "day" },
        { field: "tag:root", tags: ["shown"] },
      ];

      expect(cleanGrouping(grouping, HIDDEN)).toBe(grouping);
      expect(cleanGrouping(undefined, HIDDEN)).toBeUndefined();
    });
  });

  describe(cleanSorts, () => {
    it("drops the sorts by an unoffered tag, and all of them to the default", () => {
      const keep = { direction: "asc", key: "name" } as const;
      const hidden = { direction: "asc", key: "tag", tag: "hidden" } as const;

      expect(cleanSorts([hidden, keep], HIDDEN)).toStrictEqual([keep]);
      expect(cleanSorts([hidden], HIDDEN)).toBeUndefined();
      expect(cleanSorts([keep], HIDDEN)).toStrictEqual([keep]);
      expect(cleanSorts(undefined, HIDDEN)).toBeUndefined();
    });
  });

  describe(cleanColumns, () => {
    it("drops the unoffered columns, and all of them to the defaults", () => {
      expect(cleanColumns(["name", "hidden"], HIDDEN)).toStrictEqual(["name"]);
      expect(cleanColumns(["hidden"], HIDDEN)).toBeUndefined();
      expect(cleanColumns(undefined, HIDDEN)).toBeUndefined();
    });
  });

  describe(dropUnofferedTags, () => {
    it("keeps offered children of a blocked root and removes the blocked root pick", () => {
      const fields = createEventGroupFields([
        facet({
          id: "root",
          isFilterable: false,
          isGroupable: false,
          name: "Root",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "shown",
              name: "Shown",
              path: "Shown",
            }),
          ],
        }),
      ]);

      expect(
        dropUnofferedTags(
          {
            filter: filterOf("root", "shown"),
            group: [{ field: "tag:root", tags: ["shown"] }],
          },
          fields,
        ),
      ).toStrictEqual({ filter: filterOf("shown") });
    });

    it("names only what changed, by each menu's flag", () => {
      expect(
        dropUnofferedTags(
          {
            filter: filterOf("hidden"),
            group: [{ field: "tag:root", parent: "hidden" }],
            "select.columns": ["name", "hidden"],
            sort: [{ direction: "asc", key: "tag", tag: "hidden" }],
          },
          FIELDS,
        ),
      ).toStrictEqual({
        filter: { ...filterOf("hidden"), rules: [] },
        group: [],
        "select.columns": ["name"],
        sort: undefined,
      });
    });

    it("reads the root's own flag, and names nothing when no tag was left out", () => {
      expect(
        dropUnofferedTags({ "select.columns": ["tag:root", "name"] }, FIELDS),
      ).toStrictEqual({
        "select.columns": ["name"],
      });
      expect(
        dropUnofferedTags(
          { group: [{ field: "day" }], "select.columns": ["name"] },
          FIELDS,
        ),
      ).toBeUndefined();
    });

    it("keeps a column named like a derived root, which is no tag", () => {
      const fields = createEventGroupFields([
        facet({
          id: "duration",
          isDerived: true,
          isSelectable: false,
          name: "Duration",
        }),
      ]);

      expect(
        dropUnofferedTags({ "select.columns": ["duration"] }, fields),
      ).toBeUndefined();
    });
  });
});
