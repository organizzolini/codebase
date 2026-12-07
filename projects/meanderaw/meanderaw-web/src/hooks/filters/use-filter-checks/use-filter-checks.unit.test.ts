import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../../testing/meanders-api";
import { createFilterFields } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.utilities";
import { DEFAULT_FILTER_LINK } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";
import { useFilterWriting } from "../use-filter-writing/use-filter-writing";

import { useFilterChecks } from "./use-filter-checks";

import type { FilterGroup } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterNode,
  GalleryFilterQuery,
  GalleryFilterValue,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

const { isQueryAllowed, isSameFilterLink } = renderHook(() => useFilterChecks())
  .result.current;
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

describe(useFilterChecks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterChecks());

    expect(result.current).toStrictEqual({
      isQueryAllowed: expect.any(Function) as unknown,
      isSameFilterLink: expect.any(Function) as unknown,
    });
  });

  describe(isQueryAllowed, () => {
    it("allows a tree with each required rule once and nothing negated", () => {
      expect(isQueryAllowed(toFilterQuery(LINK, FIELDS), FIELDS)).toBe(true);
    });

    it("refuses a tree that lost, or doubled, rows or repeats", () => {
      const query = toFilterQuery(LINK, FIELDS);

      expect(
        isQueryAllowed({ ...query, rules: query.rules.slice(1) }, FIELDS),
      ).toBe(false);
      expect(
        isQueryAllowed(
          {
            ...query,
            rules: [...query.rules, rule(["shape", "repeats"], "eq", 2)],
          },
          FIELDS,
        ),
      ).toBe(false);
    });

    it("refuses a negated rule and a tree nested past the API's caps", () => {
      expect(
        isQueryAllowed(
          treeWith({
            ...rule(["path", "junctionCount"], "eq", 1),
            negated: true,
          } as GalleryFilterNode),
          FIELDS,
        ),
      ).toBe(false);

      let nested: GalleryFilterNode = rule(["path", "junctionCount"], "eq", 1);

      for (let level = 0; level < 6; level += 1) {
        nested = {
          combinator: "and",
          id: `level-${String(level)}`,
          rules: [nested],
          type: "group",
        };
      }

      expect(isQueryAllowed(treeWith(nested), FIELDS)).toBe(false);
    });
  });

  describe(isSameFilterLink, () => {
    it("compares what the links hold", () => {
      expect(isSameFilterLink(LINK, structuredClone(LINK))).toBe(true);
      expect(isSameFilterLink(LINK, { ...LINK, repeats: 7 })).toBe(false);
    });
  });
});
