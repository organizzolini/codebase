import { describe, expect, it } from "vitest";

import {
  applyGroupRules,
  syncGroupingFromFilter,
} from "./use-calendar-search.utilities";

import type { EventFilterQuery } from "../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

/**
 * A tag root's field with no tags of its own.
 */
function field(id: string): EventGroupField {
  return {
    description: "",
    id,
    label: id,
    levels: [],
    menus: {
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
    },
    nodes: [],
    options: [],
    values: [],
  };
}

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

describe("the Group facet's filter rules", () => {
  describe(applyGroupRules, () => {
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

    it("adds an is-any-of rule for a level that picks tags, one per level", () => {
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

  describe(syncGroupingFromFilter, () => {
    const grouping = [{ field: "tag:body", tags: ["sun", "moon"] }];

    it("moves the level's tags to an edited rule's values", () => {
      const next = owned(["sun"]);

      expect(
        syncGroupingFromFilter({ next, previous: OWNED }, grouping),
      ).toStrictEqual([{ field: "tag:body", tags: ["sun"] }]);
    });

    it("picks the whole root once the rule is removed or left empty", () => {
      expect(
        syncGroupingFromFilter({ next: EMPTY, previous: OWNED }, grouping),
      ).toStrictEqual([{ field: "tag:body" }]);
    });

    it("changes nothing when no owned rule changed", () => {
      expect(
        syncGroupingFromFilter({ next: OWNED, previous: OWNED }, grouping),
      ).toBe(grouping);
      expect(
        syncGroupingFromFilter({ next: EMPTY, previous: EMPTY }, grouping),
      ).toBe(grouping);
    });
  });
});
