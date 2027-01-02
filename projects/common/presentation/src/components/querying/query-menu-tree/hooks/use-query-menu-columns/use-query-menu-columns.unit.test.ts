import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryMenuColumns } from "./use-query-menu-columns";

import type { QueryMenuNode, QueryMenuRow } from "../../query-menu-tree.types";

const DEEP: QueryMenuNode = {
  children: [{ label: "D", value: "d" }],
  label: "C",
  value: "c",
};
const ITEMS: readonly QueryMenuNode[] = [
  { children: [], label: "Empty", value: "empty" },
  { children: [{ label: "E", value: "e" }], label: "A", value: "a" },
  { children: [DEEP], label: "B", value: "b" },
];

describe(useQueryMenuColumns, () => {
  it.each([
    ["the first branch holding rows", [], ["a"]],
    ["every branch down to the pick", ["d"], ["b", "b\u001Fc"]],
    ["the first pick's alone", ["e", "d"], ["a"]],
  ])("opens %s", (_, picked, expected) => {
    const { result } = renderHook(() => useQueryMenuColumns(ITEMS, picked));

    expect(result.current.open).toStrictEqual(expected);
  });

  it("opens a row in place of the one open, whatever is picked next", () => {
    const { rerender, result } = renderHook(
      ({ picked }) => useQueryMenuColumns(ITEMS, picked),
      {
        initialProps: { picked: ["d"] },
      },
    );
    const row: QueryMenuRow = {
      depth: 1,
      isBranch: true,
      isExpanded: false,
      key: "b\u001Fc",
      node: DEEP,
      parent: "b",
    };

    act(() => {
      result.current.toggle(row);
    });
    rerender({ picked: ["e"] });

    expect(result.current.open).toStrictEqual(["b", "b\u001Fc"]);
  });

  it("opens the branch open by default where nothing is picked", () => {
    const items = [...ITEMS, { ...DEEP, defaultOpen: true, value: "f" }];
    const { result } = renderHook(() => useQueryMenuColumns(items, []));

    expect(result.current.open).toStrictEqual(["f"]);
  });

  it("opens nothing where nothing nests", () => {
    const { result } = renderHook(() =>
      useQueryMenuColumns([{ label: "E", value: "e" }], ["e"]),
    );

    expect(result.current.open).toStrictEqual([]);
  });
});
