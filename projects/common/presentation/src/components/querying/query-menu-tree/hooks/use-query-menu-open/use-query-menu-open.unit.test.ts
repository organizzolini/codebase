import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMenuRows } from "../use-menu-rows/use-menu-rows";

import { useQueryMenuOpen } from "./use-query-menu-open";

import type { QueryMenuNode } from "../../query-menu-tree.types";

const { listRows } = renderHook(() => useMenuRows()).result.current;

const LEAF = [{ label: "D", value: "d" }];

const ITEMS: readonly QueryMenuNode[] = [
  { children: LEAF, defaultOpen: true, label: "A", value: "a" },
  {
    children: [{ children: LEAF, defaultOpen: true, label: "A", value: "a" }],
    label: "B",
    value: "b",
  },
  { children: LEAF, label: "C", value: "c" },
];

describe(useQueryMenuOpen, () => {
  it("opens a row by its key, and closes it", () => {
    const { result } = renderHook(() => useQueryMenuOpen(ITEMS));
    const toggle = (): void => {
      const row = listRows(ITEMS, {
        open: result.current.open,
        query: "",
      }).rows.find((entry) => entry.key === "c");

      act(() => {
        if (row !== undefined) {
          result.current.toggle(row);
        }
      });
    };

    expect(result.current.open).toStrictEqual(["a", "b\u001Fa"]);

    toggle();

    expect(result.current.open).toContain("c");

    toggle();

    expect(result.current.open).not.toContain("c");
  });

  it("opens defaults that arrive later", () => {
    const { rerender, result } = renderHook(
      (items: readonly QueryMenuNode[]) => useQueryMenuOpen(items),
      { initialProps: [] as readonly QueryMenuNode[] },
    );

    expect(result.current.open).toStrictEqual([]);

    rerender(ITEMS);

    expect(result.current.open).toStrictEqual(["a", "b\u001Fa"]);
  });

  it("keeps a default the reader closed closed as items change", () => {
    const { rerender, result } = renderHook(
      (items: readonly QueryMenuNode[]) => useQueryMenuOpen(items),
      { initialProps: ITEMS },
    );
    const [first] = listRows(ITEMS, {
      open: result.current.open,
      query: "",
    }).rows;

    act(() => {
      if (first !== undefined) {
        result.current.toggle(first);
      }
    });
    rerender([...ITEMS]);

    expect(result.current.open).toStrictEqual(["b\u001Fa"]);
  });

  it("starts with the branches leading to a pick open", () => {
    const { result } = renderHook(() =>
      useQueryMenuOpen([{ children: LEAF, label: "B", value: "b" }], ["d"]),
    );

    expect(result.current.open).toStrictEqual(["b"]);
  });
});
