import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../../testing/meanders-api";
import { createFilterFields } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.utilities";
import { DEFAULT_FILTER_LINK } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";
import { useFilterWriting } from "../use-filter-writing/use-filter-writing";

import { useFilterReading } from "./use-filter-reading";

import type { FilterGroup } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterNode,
  GalleryFilterQuery,
  GalleryFilterValue,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

const { countActiveRules, fromFilterQuery } = renderHook(() =>
  useFilterReading(),
).result.current;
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
/** A rule of the Filters tree. */
function rule(
  path: string[],
  operator: string,
  value: GalleryFilterValue | undefined,
  id = path.join("-"),
): GalleryFilterNode {
  return { id, operator, path, type: "rule", value };
}
/** The default tree with `rules` after its required two. */
function treeWith(...rules: GalleryFilterNode[]): GalleryFilterQuery {
  const base = toFilterQuery(DEFAULT_FILTER_LINK, FIELDS);

  return { ...base, rules: [...base.rules, ...rules] };
}

describe(useFilterReading, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterReading());

    expect(result.current).toStrictEqual({
      countActiveRules: expect.any(Function) as unknown,
      fromFilterQuery: expect.any(Function) as unknown,
    });
  });

  describe(fromFilterQuery, () => {
    it("reads back the link a tree was built from", () => {
      expect(
        fromFilterQuery(toFilterQuery(LINK, FIELDS), FIELDS),
      ).toStrictEqual(LINK);
      expect(
        fromFilterQuery(toFilterQuery(DEFAULT_FILTER_LINK, FIELDS), FIELDS),
      ).toStrictEqual(DEFAULT_FILTER_LINK);
    });

    it("leaves out the rules still unfinished, and the groups that leaves empty", () => {
      const query = treeWith(
        rule(["path", "junctionCount"], "", undefined),
        rule(["path", "junctionCount"], "gte", undefined),
        rule(["path", "junctionCount"], "between", [1, undefined]),
        rule(["shape", "lattice"], "eq", "  "),
        {
          combinator: "and",
          id: "empty",
          rules: [rule(["submatrix", "isChain"], "is", undefined)],
          type: "group",
        },
        rule(["path", "junctionCount"], "lt", 4, "done"),
      );

      expect(fromFilterQuery(query, FIELDS).filter).toStrictEqual({
        combinator: "and",
        rules: [{ field: "junctionCount", operator: "lt", value: 4 }],
      });
    });

    it("puts a range's ends in order, and refuses a fraction for a whole-number field", () => {
      expect(
        fromFilterQuery(
          treeWith(rule(["path", "junctionCount"], "between", [4.5, 1.5])),
          FIELDS,
        ).filter?.rules,
      ).toStrictEqual([
        { field: "junctionCount", operator: "between", value: [1.5, 4.5] },
      ]);
      expect(
        fromFilterQuery(treeWith(rule(["shape", "columns"], "eq", 1.5)), FIELDS)
          .filter,
      ).toBeUndefined();
    });

    it("falls back to rows = 4 and repeats = 12 when either is unfinished or out of range", () => {
      for (const repeats of [0, 25, 1.5, undefined]) {
        const query = toFilterQuery(LINK, FIELDS);
        const broken: GalleryFilterQuery = {
          ...query,
          rules: [
            rule(["shape", "rows"], "eq", 1.5),
            rule(["shape", "repeats"], "eq", repeats),
          ],
        };

        expect(fromFilterQuery(broken, FIELDS)).toStrictEqual(
          DEFAULT_FILTER_LINK,
        );
      }
    });

    it("reads rows = 4 and repeats = 12 for a tree that lost both", () => {
      expect(
        fromFilterQuery({ ...toFilterQuery(LINK, FIELDS), rules: [] }, FIELDS),
      ).toStrictEqual(DEFAULT_FILTER_LINK);
    });

    it("drops a rule on a field the catalog lacks, or with no path", () => {
      expect(
        fromFilterQuery(
          treeWith(
            rule(["path", "gone"], "eq", 1),
            rule([], "eq", 1, "pathless"),
          ),
          FIELDS,
        ).filter,
      ).toBeUndefined();
    });

    it("drops a negated rule, which the link cannot hold", () => {
      expect(
        fromFilterQuery(
          treeWith({
            ...rule(["path", "junctionCount"], "eq", 1),
            negated: true,
          } as GalleryFilterNode),
          FIELDS,
        ).filter,
      ).toBeUndefined();
    });
  });

  describe(countActiveRules, () => {
    it("counts the finished rules, nested ones too, and not rows or repeats", () => {
      expect(countActiveRules(toFilterQuery(LINK, FIELDS), FIELDS)).toBe(3);
      expect(
        countActiveRules(toFilterQuery(DEFAULT_FILTER_LINK, FIELDS), FIELDS),
      ).toBe(0);
    });
  });
});
