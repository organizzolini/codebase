import { describe, expect, it } from "vitest";

import {
  addNode,
  isSameTree,
  listChildren,
  mapAt,
  prune,
  toBounds,
  toNode,
} from "./filter-tree.utilities";

import type { QueryFilterNode } from "../../query-bar.types";

const EVEN: QueryFilterNode = { filter: "parity/even" };
const ODD: QueryFilterNode = { filter: "parity/odd" };

describe("filter-tree utilities", () => {
  describe(addNode, () => {
    it.each<[string, QueryFilterNode | undefined, QueryFilterNode]>([
      ["no tree", undefined, { and: [ODD] }],
      ["an AND", { and: [EVEN] }, { and: [EVEN, ODD] }],
      ["an OR", { or: [EVEN] }, { or: [EVEN, ODD] }],
      ["a leaf", EVEN, { and: [EVEN, ODD] }],
    ])("adds to %s", (_name, root, expected) => {
      expect(addNode(root, ODD)).toStrictEqual(expected);
    });
  });

  describe(listChildren, () => {
    it("lists a group's, a NOT's one and a leaf's none", () => {
      expect(listChildren({ and: [EVEN] })).toStrictEqual([EVEN]);
      expect(listChildren({ or: [ODD] })).toStrictEqual([ODD]);
      expect(listChildren({ not: EVEN })).toStrictEqual([EVEN]);
      expect(listChildren(EVEN)).toStrictEqual([]);
    });
  });

  describe(mapAt, () => {
    it("replaces the node at a path, through groups and a NOT", () => {
      const tree: QueryFilterNode = { and: [EVEN, { or: [{ not: ODD }] }] };

      expect(mapAt(tree, [1, 0, 0], () => EVEN)).toStrictEqual({
        and: [EVEN, { or: [{ not: EVEN }] }],
      });
    });

    it("removes the node a function drops, and a NOT left childless", () => {
      expect(mapAt({ and: [EVEN, ODD] }, [0], () => undefined)).toStrictEqual({
        and: [ODD],
      });
      expect(
        mapAt({ or: [{ not: ODD }] }, [0, 0], () => undefined),
      ).toStrictEqual({ or: [] });
      expect(mapAt(EVEN, [], () => undefined)).toBeUndefined();
    });

    it("leaves a leaf as it is when the path runs past it", () => {
      expect(mapAt(EVEN, [0], () => ODD)).toStrictEqual(EVEN);
    });
  });

  describe(prune, () => {
    it("keeps a valid tree as it is", () => {
      const tree: QueryFilterNode = {
        and: [
          EVEN,
          { not: ODD },
          { range: { end: 9, field: "digits", start: 1 } },
        ],
      };

      expect(prune(tree)).toStrictEqual(tree);
    });

    it("drops empty groups, a NOT with nothing, and a group left empty beneath", () => {
      expect(prune({ and: [] })).toBeUndefined();
      expect(prune({ not: { or: [] } })).toBeUndefined();
      expect(
        prune({ and: [EVEN, { or: [{ not: { and: [] } }] }] }),
      ).toStrictEqual({
        and: [EVEN],
      });
    });

    it("drops a range with no bound or with its start after its end", () => {
      expect(prune({ range: { field: "digits" } })).toBeUndefined();
      expect(
        prune({ range: { end: 1, field: "digits", start: 2 } }),
      ).toBeUndefined();
      expect(prune({ range: { field: "digits", start: 2 } })).toStrictEqual({
        range: { field: "digits", start: 2 },
      });
      expect(prune({ range: { end: 2, field: "digits" } })).toStrictEqual({
        range: { end: 2, field: "digits" },
      });
      expect(
        prune({ range: { end: 2, field: "digits", start: 2 } }),
      ).toStrictEqual({
        range: { end: 2, field: "digits", start: 2 },
      });
    });
  });

  describe(isSameTree, () => {
    it("compares trees by what they hold, absent ones included", () => {
      expect(isSameTree(undefined, undefined)).toBe(true);
      expect(isSameTree({ and: [EVEN] }, { and: [EVEN] })).toBe(true);
      expect(isSameTree({ and: [EVEN] }, { or: [EVEN] })).toBe(false);
      expect(isSameTree(EVEN, undefined)).toBe(false);
    });
  });

  describe(toBounds, () => {
    it("leaves an open bound out", () => {
      expect(toBounds(undefined, undefined)).toStrictEqual({});
      expect(toBounds(1, undefined)).toStrictEqual({ start: 1 });
      expect(toBounds(undefined, 2)).toStrictEqual({ end: 2 });
    });
  });

  describe(toNode, () => {
    it("makes the node each add-menu value stands for", () => {
      expect(toNode("filter:parity/even")).toStrictEqual(EVEN);
      expect(toNode("range:digits")).toStrictEqual({
        range: { field: "digits" },
      });
      expect(toNode("and")).toStrictEqual({ and: [] });
      expect(toNode("or")).toStrictEqual({ or: [] });
      expect(toNode("not")).toStrictEqual({ not: { and: [] } });
    });

    it("makes none for a value it does not know, whatever it is called", () => {
      expect(toNode("group:parity")).toBeUndefined();
      expect(toNode("filters")).toBeUndefined();
      expect(toNode("constructor")).toBeUndefined();
      expect(toNode("")).toBeUndefined();
    });
  });
});
