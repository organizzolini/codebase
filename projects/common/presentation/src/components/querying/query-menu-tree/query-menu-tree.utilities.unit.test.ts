import { describe, expect, it } from "vitest";

import {
  countPicked,
  listLeaves,
  listRows,
  toggleValue,
} from "./query-menu-tree.utilities";

import type { QueryMenuNode } from "./query-menu-tree.types";

const ITEMS: readonly QueryMenuNode[] = [
  {
    children: [
      { label: "Even", value: "even" },
      { children: [{ label: "Deep", value: "deep" }], label: "Odd", value: "odd" },
    ],
    label: "Parity",
    value: "parity",
  },
  { label: "Prime", note: "Only itself", value: "prime" },
  { label: "Later", lazy: true, value: "later" },
];

describe(listLeaves, () => {
  it("lists the leaves at or beneath a node", () => {
    expect(listLeaves(ITEMS[0] as QueryMenuNode).map((leaf) => leaf.value)).toStrictEqual(
      ["even", "deep"],
    );
    expect(listLeaves({ label: "A", value: "a" })).toHaveLength(1);
  });
});

describe(countPicked, () => {
  it("counts the picked leaves beneath a node", () => {
    expect(countPicked(ITEMS[0] as QueryMenuNode, ["deep", "prime"])).toBe(1);
  });
});

describe(listRows, () => {
  it("draws only the top rows while nothing is open", () => {
    expect(
      listRows(ITEMS, { open: [], query: "" }).map((row) => row.node.value),
    ).toStrictEqual(["parity", "prime", "later"]);
  });

  it("draws an open branch's rows deeper, and marks branches", () => {
    const rows = listRows(ITEMS, { open: ["parity", "odd"], query: " " });

    expect(
      rows.map((row) => [row.node.value, row.depth, row.isBranch, row.isExpanded]),
    ).toStrictEqual([
      ["parity", 0, true, true],
      ["even", 1, false, false],
      ["odd", 1, true, true],
      ["deep", 2, false, false],
      ["prime", 0, false, false],
      ["later", 0, true, false],
    ]);
  });

  it("lists only the leaves matching the search, flat, whatever is open", () => {
    expect(
      listRows(ITEMS, { open: [], query: "ITSELF" }).map((row) => row.node.value),
    ).toStrictEqual(["prime"]);
  });
});

describe(toggleValue, () => {
  it("adds a value, or removes it when present", () => {
    expect(toggleValue(["a"], "b")).toStrictEqual(["a", "b"]);
    expect(toggleValue(["a", "b"], "a")).toStrictEqual(["b"]);
  });
});
