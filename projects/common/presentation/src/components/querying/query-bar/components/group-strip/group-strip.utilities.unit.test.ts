import { describe, expect, it } from "vitest";

import { toFindGroup } from "../../query-bar.utilities";

import {
  toAddedLevels,
  toLevelLimit,
  toPartialNodes,
  toRemovedLevels,
} from "./group-strip.utilities";

import type { QueryPickChanges } from "../../query-bar.types";
import type { LevelRules } from "./group-strip.types";

const findGroup = toFindGroup([
  {
    filters: [
      { name: "Even", slug: "even" },
      { name: "Odd", slug: "odd" },
    ],
    levelPrefix: "parity/",
    name: "Parity",
    slug: "parity",
  },
  { levelPrefix: "primes/", name: "Primes", slug: "primes" },
]);
const one = { findGroup, wholeTree: false };
const whole = { findGroup, wholeTree: true };

/** The levels after a menu's changes, as the strip applies them. */
function toChangedLevels(
  levels: string[][],
  { added, removed }: QueryPickChanges,
  rules: LevelRules,
): string[][] {
  return toAddedLevels(toRemovedLevels(levels, removed, rules), added, rules);
}

describe("group strip utilities", () => {
  describe(toLevelLimit, () => {
    it("caps nothing without limits", () => {
      expect(toLevelLimit([["parity"]], one)).toBeUndefined();
      expect(toLevelLimit([["parity"]], one, {})?.blocks).toBeUndefined();
    });

    it("blocks what would add a level past the most there may be", () => {
      const limit = toLevelLimit([["parity"]], one, { groupingLevels: 1 });

      expect(limit?.blocks(["primes"])).toBe(true);
      expect(limit?.blocks(["parity/even"])).toBe(false);
      expect(limit?.reason).toBe("Level limit for this grouping: 1.");
    });

    it("lets a grouping already past the most change without growing", () => {
      const levels = [["parity"], ["primes"]];
      const limit = toLevelLimit(levels, one, { groupingLevels: 1 });

      expect(limit?.blocks(["parity/even"])).toBe(false);
    });

    it("blocks a filter past the most, never a group's own box", () => {
      const limit = toLevelLimit([["parity/even"]], one, {
        groupingFilters: 1,
      });

      expect(limit?.blocks(["parity/odd"])).toBe(true);
      expect(limit?.blocks(["primes"])).toBe(false);
    });
  });

  describe(toPartialNodes, () => {
    it("marks the groups a filter narrows", () => {
      const groups = [
        { label: "Parity", value: "parity" },
        { label: "Primes", value: "primes" },
      ];

      expect(
        toPartialNodes(groups, ["primes/two"], new Set(["primes"])).map(
          (node) => node.partial,
        ),
      ).toStrictEqual([false, true]);
    });
  });

  describe("a nested group's parent", () => {
    const nested = { children: [], label: "Primes", value: "primes" };
    const category = {
      children: [nested],
      label: "Kinds",
      value: "category:Kinds",
    };

    it.each([
      ["a level", [nested], ["primes"], []],
      ["a filter", [nested], ["primes/two"], ["primes"]],
      ["a category's level", [category], ["primes"], []],
    ])(
      "reads as partial when %s beneath is picked",
      (_name, children, picked, narrowed) => {
        const groups = [{ children, label: "Parity", value: "parity" }];

        expect(
          toPartialNodes(groups, picked, new Set(narrowed))[0]?.partial,
        ).toBe(true);
      },
    );
  });

  describe("a menu's changes", () => {
    it("widens a narrowed level from its box, and adds or removes others", () => {
      expect(
        toChangedLevels(
          [["parity/even"]],
          { added: ["parity"], removed: [] },
          one,
        ),
      ).toStrictEqual([["parity"]]);
      expect(
        toChangedLevels([["parity"]], { added: ["primes"], removed: [] }, one),
      ).toStrictEqual([["parity"], ["primes"]]);
      expect(
        toChangedLevels([["parity"]], { added: [], removed: ["parity"] }, one),
      ).toStrictEqual([]);
    });

    it("adds several groups and filters in any order", () => {
      expect(
        toChangedLevels(
          [["parity/even"]],
          { added: ["primes/two", "parity/odd", "primes"], removed: [] },
          one,
        ),
      ).toStrictEqual([["parity/even", "parity/odd"], ["primes/two"]]);
    });

    it("widens a level emptied of filters, unless it is over the whole tree", () => {
      const changes = { added: [], removed: ["parity/even"] };

      expect(toChangedLevels([["parity/even"]], changes, one)).toStrictEqual([
        ["parity"],
      ]);
      expect(toChangedLevels([["parity/even"]], changes, whole)).toStrictEqual(
        [],
      );
      // Another level still holds the group, so the emptied one goes.
      expect(
        toChangedLevels([["parity/even"], ["parity/odd"]], changes, one),
      ).toStrictEqual([["parity/odd"]]);
    });

    it("drops a level cleared of its filters and its group at once", () => {
      expect(
        toChangedLevels(
          [["parity/even", "parity/odd"], ["primes"]],
          {
            added: [],
            removed: ["primes", "parity", "parity/even", "parity/odd"],
          },
          one,
        ),
      ).toStrictEqual([]);
    });

    it("stands a group's box for the group once", () => {
      expect(
        toChangedLevels(
          [["parity/even"], ["primes"], ["parity/odd"]],
          { added: ["parity"], removed: [] },
          whole,
        ),
      ).toStrictEqual([["parity"], ["primes"]]);
    });

    it("adds a new group right after the level picked from", () => {
      expect(
        toChangedLevels(
          [["parity"], ["parity/odd"]],
          { added: ["primes"], removed: [] },
          { ...whole, at: 0 },
        ),
      ).toStrictEqual([["parity"], ["primes"], ["parity/odd"]]);
    });
  });
});
