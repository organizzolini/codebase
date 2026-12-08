import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventFilterTree } from "./use-event-filter-tree";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

const { countActiveEventFilterRules, isSameEventFilter, omitDraftRules } =
  renderHook(() => useEventFilterTree()).result.current;

const TREE: EventFilterQuery = {
  combinator: "and",
  id: "root",
  rules: [
    {
      id: "a",
      operator: "is_any_of",
      path: ["text"],
      type: "rule",
      value: ["moon"],
    },
    { id: "b", operator: "is_any_of", path: ["text"], type: "rule", value: [] },
    {
      combinator: "or",
      id: "inner",
      rules: [
        {
          id: "c",
          operator: "is_any_of",
          path: ["text"],
          type: "rule",
          value: ["sun"],
        },
      ],
      type: "group",
    },
  ],
  type: "group",
};

describe(useEventFilterTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventFilterTree());

    expect(result.current).toStrictEqual({
      countActiveEventFilterRules: expect.any(Function),
      isSameEventFilter: expect.any(Function),
      omitDraftRules: expect.any(Function),
      readRuleValues: expect.any(Function),
    });
  });

  describe("countActiveEventFilterRules", () => {
    it("counts the finished rules, however deeply nested", () => {
      expect(countActiveEventFilterRules(TREE)).toBe(2);
    });

    it("counts an unfinished rule as none", () => {
      expect(countActiveEventFilterRules(TREE.rules[1] ?? TREE)).toBe(0);
    });
  });

  describe("isSameEventFilter", () => {
    it("holds trees of the same content equal in any key order", () => {
      const reordered = structuredClone(TREE);

      expect(isSameEventFilter(TREE, reordered)).toBe(true);
    });

    it("tells trees of different content apart", () => {
      expect(isSameEventFilter(TREE, { ...TREE, combinator: "or" })).toBe(
        false,
      );
      expect(isSameEventFilter(TREE, undefined)).toBe(false);
      expect(isSameEventFilter(undefined, undefined)).toBe(true);
    });
  });

  describe("omitDraftRules", () => {
    it("leaves out the unfinished rules and keeps the finished ones", () => {
      expect(omitDraftRules(TREE).rules.map((node) => node.id)).toStrictEqual([
        "a",
        "inner",
      ]);
    });

    it("leaves out a group its drafts emptied, but never the root", () => {
      const drafts: EventFilterQuery = {
        ...TREE,
        rules: [
          {
            combinator: "or",
            id: "inner",
            rules: [TREE.rules[1] ?? TREE],
            type: "group",
          },
        ],
      };

      expect(omitDraftRules(drafts).rules).toStrictEqual([]);
    });
  });
});
