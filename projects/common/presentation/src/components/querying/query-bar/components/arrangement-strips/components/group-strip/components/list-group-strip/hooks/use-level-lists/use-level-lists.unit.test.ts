import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../../query-bar.fixtures";
import { useLevelLists } from "./use-level-lists";

const {
  toAddedLevels,
  toBulkLevelChanges,
  toLevelLimit,
  toLevelLook,
  toRemovedLevels,
} = renderHook(() => useLevelLists()).result.current;

describe("list group strip utilities", () => {
  describe(toLevelLimit, () => {
    it("caps nothing without limits", () => {
      expect(toLevelLimit([["parity"]], undefined)).toBeUndefined();
      expect(toLevelLimit([["parity"]], undefined, {})?.blocks).toBeUndefined();
    });

    it("blocks what would add a level past the most there may be", () => {
      const limit = toLevelLimit([["parity"]], undefined, {
        groupingLevels: 1,
      });

      expect(limit?.blocks(["primes"])).toBe(true);
      expect(limit?.blocks(["parity/even"])).toBe(false);
      expect(limit?.reason).toBe("Most this grouping takes: levels 1.");
    });

    it("lets a grouping already past the most change without growing", () => {
      const limit = toLevelLimit([["parity"], ["primes"]], undefined, {
        groupingLevels: 1,
      });

      expect(limit?.blocks(["parity/even"])).toBe(false);
    });

    it("blocks an option past the most, never a group's own box", () => {
      const limit = toLevelLimit([["parity/even"]], undefined, {
        groupingFilters: 1,
      });

      expect(limit?.blocks(["parity/odd"])).toBe(true);
      expect(limit?.blocks(["primes"])).toBe(false);
    });
  });

  describe(toAddedLevels, () => {
    it("adds several groups and options in any order", () => {
      expect(
        toAddedLevels(
          [["parity/even"]],
          ["primes/two", "parity/odd", "primes"],
        ),
      ).toStrictEqual([["parity/even", "parity/odd"], ["primes/two"]]);
    });

    it("stands a group's box for the group once", () => {
      expect(
        toAddedLevels(
          [["parity/even"], ["primes"], ["parity/odd"]],
          ["parity"],
        ),
      ).toStrictEqual([["parity"], ["primes"]]);
    });

    it("keeps two levels under one group, and two groups in one level", () => {
      const levels = [["parity/even", "primes/two"], ["parity/odd"]];

      expect(toAddedLevels(levels, ["primes/three"], 0)).toStrictEqual([
        ["parity/even", "primes/two", "primes/three"],
        ["parity/odd"],
      ]);
    });

    it("adds a new group right after the level picked from", () => {
      expect(
        toAddedLevels([["parity"], ["parity/odd"]], ["primes"], 0),
      ).toStrictEqual([["parity"], ["primes"], ["parity/odd"]]);
    });
  });

  describe("a tick of what another level holds", () => {
    it.each([
      ["an option", "parity/even"],
      ["a group's box", "parity"],
    ])("moves %s into the level picked from", (_what, entry) => {
      expect(toAddedLevels([[entry], ["primes"]], [entry], 1)).toStrictEqual([
        ["primes", entry],
      ]);
    });

    it("is allowed at the caps, adding neither level nor option", () => {
      const limit = toLevelLimit([["parity/even"], ["primes/two"]], 1, {
        groupingFilters: 1,
        groupingLevels: 1,
      });

      expect(limit?.blocks(["parity/even"])).toBe(false);
      expect(limit?.blocks(["parity/odd"])).toBe(true);
    });
  });

  describe(toRemovedLevels, () => {
    it("drops an emptied level, never widening it", () => {
      expect(toRemovedLevels([["parity/even"]], ["parity/even"])).toStrictEqual(
        [],
      );
    });

    it("removes from the picked level only", () => {
      expect(
        toRemovedLevels([["parity"], ["parity"]], ["parity"], 1),
      ).toStrictEqual([["parity"]]);
    });
  });

  describe("toBulkLevelChanges", () => {
    it("takes a dropped group's options with it, and keeps a counted one's", () => {
      expect(
        toBulkLevelChanges(
          ["parity/even"],
          ["parity/even", "parity", "primes"],
        ),
      ).toStrictEqual({ added: ["primes"], removed: [] });
      expect(toBulkLevelChanges(["parity/even"], [])).toStrictEqual({
        added: [],
        removed: ["parity/even", "parity"],
      });
    });
  });

  describe("toLevelLook", () => {
    it("names each group with its options", () => {
      expect(
        toLevelLook(CATALOG, ["parity/even", "parity/odd", "primes"]).name,
      ).toBe("Parity: Even, Odd, Primes");
    });

    it("asks the catalog first", () => {
      expect(
        toLevelLook(
          { ...CATALOG, describeLevel: () => ({ name: "89 Bodies" }) },
          ["parity"],
        ),
      ).toStrictEqual({ name: "89 Bodies" });
    });
  });
});
