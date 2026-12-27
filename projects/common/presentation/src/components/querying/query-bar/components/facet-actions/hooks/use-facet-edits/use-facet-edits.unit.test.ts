import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readQuery } from "../../../../../query-link/query-link.utilities";
import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useAttributePicks } from "../../../attribute-menu/hooks/use-attribute-picks/use-attribute-picks";

import { useFacetEdits } from "./use-facet-edits";

import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;
const {
  joinWithOr,
  keepOnly: keepOnlyWith,
  moveLevel: moveLevelWith,
  removeFacet: removeFacetWith,
  reverseLevel,
  tidyFilters,
} = renderHook(() => useFacetEdits()).result.current;
const { keepRequired, toLevels } = renderHook(() => useAttributePicks()).result
  .current;

const removeFacet = (
  index: Parameters<typeof removeFacetWith>[0],
  query: Parameters<typeof removeFacetWith>[1],
  place: Omit<
    Parameters<typeof removeFacetWith>[2],
    "keepRequired" | "toLevels"
  >,
): ReturnType<typeof removeFacetWith> =>
  removeFacetWith(index, query, { ...place, keepRequired, toLevels });

const moveLevel = (
  query: Parameters<typeof moveLevelWith>[0],
  move: Omit<Parameters<typeof moveLevelWith>[1], "toLevels">,
): ReturnType<typeof moveLevelWith> =>
  moveLevelWith(query, { ...move, toLevels });

const keepOnly = (
  index: Parameters<typeof keepOnlyWith>[0],
  query: Parameters<typeof keepOnlyWith>[1],
  place: Omit<Parameters<typeof keepOnlyWith>[2], "toLevels">,
): ReturnType<typeof keepOnlyWith> =>
  keepOnlyWith(index, query, { ...place, toLevels });

const index = indexAttributes(SAMPLE_ATTRIBUTES);
const EMPTY: QueryState = { display: [], layout: "table" };
const RED: QueryFilterRule = {
  field: "color",
  operator: "IS",
  values: ["red"],
};
const ROUND: QueryFilterRule = {
  field: "shape",
  operator: "IS",
  values: ["round"],
};
const OPEN: QueryFilterRule = {
  field: "status",
  operator: "IS",
  values: ["open"],
};

const filtered = (...rules: QueryFilterRule[]): QueryState => ({
  ...EMPTY,
  filtering: { rules },
});
const grouped = (...levels: string[]): QueryState => ({
  ...EMPTY,
  grouping: { levels },
});
const sorted = (...fields: string[]): QueryState => ({
  ...EMPTY,
  sorting: { levels: fields.map((field) => ({ field, order: "ASCENDING" })) },
});

describe("facet actions", () => {
  describe("moveLevel", () => {
    it("swaps a group level with its neighbor", () => {
      expect(
        moveLevel(grouped("color", "shape"), {
          at: 0,
          step: 1,
          strip: "group",
        }),
      ).toStrictEqual(grouped("shape", "color"));
    });

    it("swaps a sort level, keeping each order", () => {
      expect(
        moveLevel(sorted("color", "shape"), { at: 1, step: -1, strip: "sort" }),
      ).toStrictEqual(sorted("shape", "color"));
    });

    it("gives the query itself with nowhere to go", () => {
      const query = grouped("color", "shape");

      expect(moveLevel(query, { at: 0, step: -1, strip: "group" })).toBe(query);
      expect(moveLevel(query, { at: 1, step: 1, strip: "group" })).toBe(query);
      expect(moveLevel(query, { at: 5, step: -1, strip: "group" })).toBe(query);
    });
  });

  describe("keepOnly", () => {
    it("keeps one group level and the required ones", () => {
      expect(
        keepOnly(index, grouped("color", "kind", "shape"), {
          at: 2,
          strip: "group",
        }),
      ).toStrictEqual(grouped("kind", "shape"));
    });

    it("keeps a root holding a required level", () => {
      expect(
        keepOnly(index, grouped("record", "color"), { at: 1, strip: "group" }),
      ).toStrictEqual(grouped("record", "color"));
    });

    it("keeps one sort level", () => {
      expect(
        keepOnly(index, sorted("color", "shape"), { at: 1, strip: "sort" }),
      ).toStrictEqual(sorted("shape"));
    });

    it("keeps one filter and the required ones", () => {
      expect(
        keepOnly(index, filtered(RED, OPEN, ROUND), { at: 2, strip: "filter" }),
      ).toStrictEqual(filtered(OPEN, ROUND));
    });

    it("keeps one part of an or filter alone, as a plain filter", () => {
      const query = filtered(
        { ...RED, either: "or-1" },
        { ...ROUND, either: "or-1" },
        OPEN,
      );

      expect(keepOnly(index, query, { at: 1, strip: "filter" })).toStrictEqual(
        filtered(ROUND, OPEN),
      );
    });

    it("gives the query itself when nothing else would go", () => {
      for (const [query, strip] of [
        [filtered(OPEN, RED), "filter"],
        [grouped("color"), "group"],
        [sorted("color"), "sort"],
      ] as const) {
        const at = strip === "filter" ? 1 : 0;

        expect(keepOnly(index, query, { at, strip })).toBe(query);
      }
    });
  });

  describe("removeFacet", () => {
    it("removes a level, and the grouping or sorting left empty", () => {
      expect(
        removeFacet(index, grouped("color"), { at: 0, strip: "group" })
          .grouping,
      ).toBeUndefined();
      expect(
        removeFacet(index, sorted("color", "shape"), { at: 0, strip: "sort" }),
      ).toStrictEqual(sorted("shape"));
    });

    it("never removes a required level or filter", () => {
      const levels = grouped("kind");
      const root = grouped("record");
      const rules = filtered(OPEN);

      expect(removeFacet(index, levels, { at: 0, strip: "group" })).toBe(
        levels,
      );
      expect(removeFacet(index, root, { at: 0, strip: "group" })).toBe(root);
      expect(removeFacet(index, rules, { at: 0, strip: "filter" })).toBe(rules);
    });

    it("removes one of two filters on a required attribute", () => {
      const closed = { ...OPEN, values: ["closed"] };

      expect(
        removeFacet(index, filtered(OPEN, closed), { at: 0, strip: "filter" }),
      ).toStrictEqual(filtered(closed));
    });

    it("removes one part of an or filter, leaving a plain filter", () => {
      const query = filtered(
        { ...RED, either: "or-1" },
        { ...ROUND, either: "or-1" },
      );

      expect(
        removeFacet(index, query, { at: 0, strip: "filter" }),
      ).toStrictEqual(filtered(ROUND));
    });
  });

  describe(reverseLevel, () => {
    it("turns one sort level about", () => {
      const reversed = reverseLevel(sorted("color", "shape"), 1);

      expect(reversed.sorting?.levels).toStrictEqual([
        { field: "color", order: "ASCENDING" },
        { field: "shape", order: "DESCENDING" },
      ]);
      expect(reverseLevel(reversed, 1)).toStrictEqual(sorted("color", "shape"));
    });
  });

  describe(joinWithOr, () => {
    it("names the filter with an either not in use", () => {
      const query = filtered(
        { ...RED, either: "or-1" },
        { ...ROUND, either: "or-1" },
        OPEN,
      );
      const { either, query: next } = joinWithOr(query, 2);

      expect(either).toBe("or-2");
      expect(next.filtering?.rules[2]).toStrictEqual({
        ...OPEN,
        either: "or-2",
      });
    });

    it("keeps the either a part already has", () => {
      const query = filtered({ ...RED, either: "or-7" });

      expect(joinWithOr(query, 0)).toStrictEqual({ either: "or-7", query });
    });
  });

  describe("the search box's filter", () => {
    it("is never joined under its name", () => {
      const query = filtered({ ...RED, either: "search" });
      const { either, query: next } = joinWithOr(query, 0);

      expect(either).toBe("or-1");
      expect(next.filtering?.rules).toStrictEqual([{ ...RED, either: "or-1" }]);
    });
  });

  describe(tidyFilters, () => {
    it("drops the name of a lone either a link holds", () => {
      const query = readQuery(
        { filtering: { rules: [{ ...RED, either: "or-1" }] } },
        { layout: "table", layouts: ["table"] },
      );

      expect(query.filtering?.rules[0]?.either).toBe("or-1");
      expect(tidyFilters(query).filtering).toStrictEqual({ rules: [RED] });
    });

    it("leaves a filter of two parts, and the search box's rules", () => {
      const query = filtered(
        { ...RED, either: "or-1" },
        { ...ROUND, either: "or-1" },
        { ...OPEN, either: "search" },
      );

      expect(tidyFilters(query)).toBe(query);
    });
  });

  describe("a facet no longer there", () => {
    it("leaves the query to every action, and only names an or", () => {
      const place = { at: 3, strip: "filter" } as const;

      expect(keepOnly(index, EMPTY, place)).toBe(EMPTY);
      expect(removeFacet(index, EMPTY, place)).toBe(EMPTY);
      expect(reverseLevel(EMPTY, 3)).toBe(EMPTY);
      expect(tidyFilters(EMPTY)).toBe(EMPTY);
      expect(joinWithOr(EMPTY, 3)).toStrictEqual({
        either: "or-1",
        query: EMPTY,
      });
    });

    it("removes a level naming what is not loaded", () => {
      const place = { at: 0, strip: "group" } as const;

      expect(
        removeFacet(index, grouped("tone"), place).grouping,
      ).toBeUndefined();
    });
  });
});
