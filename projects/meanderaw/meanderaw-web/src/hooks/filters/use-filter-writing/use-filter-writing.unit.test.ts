import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../../testing/meanders-api";
import { createFilterFields } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.utilities";
import { DEFAULT_FILTER_LINK } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";

import { useFilterWriting } from "./use-filter-writing";

import type { FilterGroup } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type { FilterLink } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

const { toFilterQuery } = renderHook(() => useFilterWriting()).result.current;

const FIELDS = createFilterFields(FIXTURE_CHARACTERISTICS);
const FILTER: FilterGroup = {
  combinator: "or",
  rules: [
    { field: "junctionCount", operator: "between", value: [1, 3] },
    {
      combinator: "and",
      rules: [
        { field: "isChain", operator: "is", value: true },
        { field: "lattice", operator: "ne", value: "1" },
      ],
    },
  ],
};
const LINK: FilterLink = {
  filter: FILTER,
  repeats: 6,
  rows: { operator: "gte", value: 3 },
};

describe(useFilterWriting, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterWriting());

    expect(result.current).toStrictEqual({
      toFilterQuery: expect.any(Function) as unknown,
    });
  });

  describe(toFilterQuery, () => {
    it("opens with rows, then repeats, then the tree's rules under its combinator", () => {
      const query = toFilterQuery(LINK, FIELDS);

      expect(query.combinator).toBe("or");
      expect(query.rules.map((node) => node.id)).toStrictEqual([
        "rows",
        "repeats",
        "filter-0",
        "filter-1",
      ]);
      expect(query.rules[0]).toMatchObject({
        operator: "gte",
        path: ["shape", "rows"],
        value: 3,
      });
      expect(query.rules[1]).toMatchObject({
        operator: "eq",
        path: ["shape", "repeats"],
        value: 6,
      });
      expect(query.rules[2]).toMatchObject({
        path: ["path", "junctionCount"],
        value: [1, 3],
      });
      expect(query.rules[3]).toMatchObject({
        combinator: "and",
        rules: [
          { path: ["submatrix", "isChain"], value: true },
          { path: ["shape", "lattice"], value: "1" },
        ],
        type: "group",
      });
    });

    it("puts a rule on a field the catalog lacks under shape", () => {
      expect(
        toFilterQuery(
          {
            ...DEFAULT_FILTER_LINK,
            filter: {
              combinator: "and",
              rules: [{ field: "gone", operator: "eq", value: 1 }],
            },
          },
          FIELDS,
        ).rules[2],
      ).toMatchObject({ path: ["shape", "gone"] });
    });

    it("holds just rows and repeats for a link with no filter", () => {
      expect(
        toFilterQuery(DEFAULT_FILTER_LINK, FIELDS).rules.map((node) => node.id),
      ).toStrictEqual(["rows", "repeats"]);
    });
  });
});
