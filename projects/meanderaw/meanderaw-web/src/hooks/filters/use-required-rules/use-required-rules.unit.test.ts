import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../../testing/meanders-api";
import { createFilterFields } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.utilities";
import { DEFAULT_FILTER_LINK } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";
import { useFilterWriting } from "../use-filter-writing/use-filter-writing";

import { useRequiredRules } from "./use-required-rules";

import type { FilterGroup } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterNode,
  GalleryFilterQuery,
  GalleryFilterValue,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

const { ensureRequiredRules } = renderHook(() => useRequiredRules()).result
  .current;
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

describe(useRequiredRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRequiredRules());

    expect(result.current).toStrictEqual({
      ensureRequiredRules: expect.any(Function) as unknown,
      findRequired: expect.any(Function) as unknown,
      isRequiredNode: expect.any(Function) as unknown,
      toRequiredNodes: expect.any(Function) as unknown,
    });
  });

  describe(ensureRequiredRules, () => {
    it("puts back the rule a tree lost, at its default, ahead of the others", () => {
      const restored = ensureRequiredRules({
        ...treeWith(rule(["path", "junctionCount"], "eq", 1)),
        rules: [rule(["path", "junctionCount"], "eq", 1)],
      });

      expect(restored.rules.map((node) => node.id)).toStrictEqual([
        "rows",
        "repeats",
        "path-junctionCount",
      ]);
      expect(restored.rules[0]).toMatchObject({ operator: "eq", value: 4 });
      expect(restored.rules[1]).toMatchObject({ operator: "eq", value: 12 });
    });

    it("keeps the rules a tree has, each once, and drops a second", () => {
      const query = toFilterQuery(LINK, FIELDS);
      const duplicated = {
        ...query,
        rules: [...query.rules, rule(["shape", "rows"], "eq", 9, "again")],
      };

      expect(
        ensureRequiredRules(duplicated).rules.map((node) => node.id),
      ).toStrictEqual(["rows", "repeats", "filter-0", "filter-1"]);
    });
  });
});
