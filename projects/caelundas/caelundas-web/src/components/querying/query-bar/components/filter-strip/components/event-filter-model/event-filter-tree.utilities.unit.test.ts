import { describe, expect, it } from "vitest";

import { normalizeEventFilter } from "./event-filter-tree.utilities";

describe("event filter tree utilities", () => {
  describe(normalizeEventFilter, () => {
    it("writes keys in one fixed order and drops an unset negated", () => {
      const normalized = normalizeEventFilter({
        combinator: "and",
        id: "root",
        rules: [
          {
            id: "a",
            negated: undefined,
            operator: "is",
            path: ["text"],
            type: "rule",
            value: ["moon"],
          },
        ],
        type: "group",
      });

      expect(JSON.stringify(normalized)).toBe(
        '{"combinator":"and","id":"root","rules":[{"id":"a","operator":"is","path":["text"],"type":"rule","value":["moon"]}],"type":"group"}',
      );
    });

    it("keeps a set negated and normalizes nested groups", () => {
      const normalized = normalizeEventFilter({
        combinator: "or",
        id: "root",
        rules: [
          {
            combinator: "and",
            id: "inner",
            rules: [
              {
                id: "b",
                negated: true,
                operator: "is",
                path: ["text"],
                type: "rule",
                value: ["sun"],
              },
            ],
            type: "group",
          },
        ],
        type: "group",
      });

      expect(normalized.rules).toStrictEqual([
        {
          combinator: "and",
          id: "inner",
          rules: [
            {
              id: "b",
              negated: true,
              operator: "is",
              path: ["text"],
              type: "rule",
              value: ["sun"],
            },
          ],
          type: "group",
        },
      ]);
    });
  });
});
