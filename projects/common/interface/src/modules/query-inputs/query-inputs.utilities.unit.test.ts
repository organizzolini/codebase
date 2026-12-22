import { describe, expect, it } from "vitest";

import {
  countSetKeys,
  isSet,
  isWithinFilterTreeLimits,
  readRoot,
} from "./query-inputs.utilities";

const limits = { depth: 8, nodes: 64 };

/** A filter leaf wrapped in NOT nodes, so the leaf sits at the given depth. */
function chain(depth: number): unknown {
  let node: unknown = { filter: "group/filter" };
  for (let level = 1; level < depth; level++) node = { not: node };

  return node;
}

describe("query inputs utilities", () => {
  describe(isSet, () => {
    it("treats null and undefined as unset and everything else as set", () => {
      expect.hasAssertions();

      expect(isSet(null)).toBe(false);
      expect(isSet(undefined)).toBe(false);
      expect(isSet(0)).toBe(true);
      expect(isSet("")).toBe(true);
    });
  });

  describe(countSetKeys, () => {
    it("counts only the keys a node sets", () => {
      expect.hasAssertions();

      expect(countSetKeys({ filter: "group/filter", not: null })).toBe(1);
      expect(
        countSetKeys({ and: [{ filter: "group/filter" }], or: null }),
      ).toBe(1);
    });
  });

  describe(readRoot, () => {
    it("reads the root of a raw filtering input and nothing else", () => {
      expect.hasAssertions();

      expect(readRoot({ root: { filter: "group/filter" } })).toStrictEqual({
        filter: "group/filter",
      });
      expect(readRoot("not a record")).toBeUndefined();
    });
  });

  describe(isWithinFilterTreeLimits, () => {
    it("accepts a tree within both limits", () => {
      expect.hasAssertions();

      expect(
        isWithinFilterTreeLimits(
          {
            and: [
              { filter: "group/a" },
              { not: { or: [{ filter: "group/b" }, { filter: "group/c" }] } },
            ],
          },
          limits,
        ),
      ).toBe(true);
    });

    it("refuses a tree deeper than its limit", () => {
      expect.hasAssertions();

      expect(isWithinFilterTreeLimits(chain(9), limits)).toBe(false);
    });

    it("refuses a tree with more nodes than its limit", () => {
      expect.hasAssertions();

      const wide = {
        and: Array.from({ length: 64 }, () => ({ filter: "group/filter" })),
      };

      expect(isWithinFilterTreeLimits(wide, limits)).toBe(false);
    });

    it("refuses a 10,000-deep chain without recursing", () => {
      expect.hasAssertions();

      expect(isWithinFilterTreeLimits(chain(10_000), limits)).toBe(false);
    });
  });
});
