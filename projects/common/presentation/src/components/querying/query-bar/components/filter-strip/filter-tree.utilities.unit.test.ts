import { describe, expect, it } from "vitest";

import { addNode, listChildren, mapAt } from "./filter-tree.utilities";

import type { QueryFilterNode } from "../../query-bar.types";

const EVEN: QueryFilterNode = { filter: "parity/even" };
const ODD: QueryFilterNode = { filter: "parity/odd" };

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
    expect(mapAt({ or: [{ not: ODD }] }, [0, 0], () => undefined)).toStrictEqual(
      { or: [] },
    );
    expect(mapAt(EVEN, [], () => undefined)).toBeUndefined();
  });

  it("leaves a leaf as it is when the path runs past it", () => {
    expect(mapAt(EVEN, [0], () => ODD)).toStrictEqual(EVEN);
  });
});
