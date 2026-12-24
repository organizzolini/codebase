import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupRules } from "./use-group-rules";

import type { EventFilterQuery } from "../../../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventGroupField } from "../../event-groups.types";

/**
 * A tag field with no tags of its own.
 */
function field(id: string): EventGroupField {
  return {
    description: "",
    id,
    label: id,
    menus: {
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
    },
    options: [],
    values: [],
  };
}

const { applyGroupRules } = renderHook(() => useGroupRules()).result.current;

const FIELDS = [field("tag:body"), field("tag:sign")];

const EMPTY: EventFilterQuery = {
  combinator: "and",
  id: "filter",
  rules: [],
  type: "group",
};

/**
 * A filter holding the rule the Group facet owns for the body root.
 */
function owned(value: string[]): EventFilterQuery {
  return {
    ...EMPTY,
    rules: [
      {
        id: "group:tag:body",
        operator: "is_any_of",
        path: ["tag:body"],
        type: "rule",
        value,
      },
    ],
  };
}

const OWNED = owned(["sun", "moon"]);

describe(useGroupRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupRules());

    expect(result.current).toStrictEqual({
      applyGroupRules: expect.any(Function),
    });
  });

  describe("applyGroupRules", () => {
    it("adds no rule for the default grouping or for none", () => {
      expect(applyGroupRules(EMPTY, [], FIELDS)).toBe(EMPTY);
      expect(
        applyGroupRules(
          EMPTY,
          [{ field: "tag:body" }, { field: "tag:sign" }],
          FIELDS,
        ),
      ).toBe(EMPTY);
      expect(
        applyGroupRules(
          EMPTY,
          [{ field: "tag:*", tags: ["tag-body", "tag-sign"] }],
          FIELDS,
        ),
      ).toBe(EMPTY);
    });

    it("adds a has-any-of rule for a level that picks tags, one per level", () => {
      const filter = applyGroupRules(
        EMPTY,
        [
          { field: "tag:body", tags: ["sun", "moon"] },
          { field: "tag:sign", tags: ["aries"] },
        ],
        FIELDS,
      );

      expect(filter.rules).toStrictEqual([
        {
          id: "group:tag:body",
          operator: "is_any_of",
          path: ["tag:body"],
          type: "rule",
          value: ["sun", "moon"],
        },
        {
          id: "group:tag:sign",
          operator: "is_any_of",
          path: ["tag:sign"],
          type: "rule",
          value: ["aries"],
        },
      ]);
    });

    it("keeps the rules of the filter it adds to, and ignores a field the data lacks", () => {
      const other = {
        id: "mine",
        operator: "contains",
        path: ["text"],
        type: "rule" as const,
        value: "x",
      };
      const filter = applyGroupRules(
        { ...EMPTY, rules: [other] },
        [
          { field: "tag:gone", tags: ["a"] },
          { field: "tag:sign", tags: ["a"] },
        ],
        FIELDS,
      );

      expect(filter.rules).toHaveLength(2);
      expect(filter.rules[0]).toBe(other);
    });

    it("rewrites the rule it owns to the level's tags, and removes it when the level no longer picks", () => {
      const rewritten = applyGroupRules(
        OWNED,
        [{ field: "tag:body", tags: ["sun"] }],
        FIELDS,
      );

      expect(rewritten.rules[0]).toMatchObject({ value: ["sun"] });
      expect(applyGroupRules(OWNED, [], FIELDS).rules).toStrictEqual([]);
      expect(
        applyGroupRules(
          OWNED,
          [{ field: "tag:body", tags: ["sun", "moon"] }],
          FIELDS,
        ),
      ).toBe(OWNED);
    });

    it("writes one is-any-of rule for the tags of a root, across branches", () => {
      const filter = applyGroupRules(
        EMPTY,
        [{ field: "tag:body", tags: ["planet", "asteroid"] }],
        FIELDS,
      );

      expect(filter.rules).toStrictEqual([
        {
          id: "group:tag:body",
          operator: "is_any_of",
          path: ["tag:body"],
          type: "rule",
          value: ["planet", "asteroid"],
        },
      ]);
    });

    it("reads an is-any-of rule as owned, and rewrites its tags to the level's", () => {
      const older: EventFilterQuery = {
        ...EMPTY,
        rules: [
          {
            id: "group:tag:body",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["sun", "moon"],
          },
        ],
      };

      expect(
        applyGroupRules(
          older,
          [{ field: "tag:body", tags: ["sun", "moon"] }],
          FIELDS,
        ),
      ).toBe(older);
      expect(
        applyGroupRules(older, [{ field: "tag:body", tags: ["sun"] }], FIELDS)
          .rules[0],
      ).toMatchObject({ operator: "is_any_of", value: ["sun"] });
    });

    it("leaves a rule picking the field itself, adding its own beside it", () => {
      const anyBody = owned(["body"]);

      expect(applyGroupRules(anyBody, [{ field: "tag:body" }], FIELDS)).toBe(
        anyBody,
      );
      expect(
        applyGroupRules(anyBody, [{ field: "tag:body", tags: ["sun"] }], FIELDS)
          .rules,
      ).toMatchObject([
        { value: ["body"] },
        { id: "group:tag:body-again", value: ["sun"] },
      ]);
    });

    it("scopes an OR filter in an AND before adding its rule", () => {
      const either: EventFilterQuery = {
        ...EMPTY,
        combinator: "or",
        rules: [
          { id: "a", operator: "eq", path: ["hour"], type: "rule", value: 1 },
          { id: "b", operator: "eq", path: ["hour"], type: "rule", value: 2 },
        ],
      };
      const filter = applyGroupRules(
        either,
        [{ field: "tag:body", tags: ["sun"] }],
        FIELDS,
      );

      expect(filter.combinator).toBe("and");
      expect(filter.rules[0]).toBe(either);
      expect(filter.rules).toHaveLength(2);
    });
  });
});
