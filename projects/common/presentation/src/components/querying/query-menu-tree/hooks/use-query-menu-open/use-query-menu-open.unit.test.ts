import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuOpen } from "./use-query-menu-open";

import type { QueryMenuNode } from "../../query-menu-tree.types";
import { useMenuRows } from "../use-menu-rows/use-menu-rows";

const { listRows } = renderHook(() => useMenuRows()).result.current;

const ITEMS: readonly QueryMenuNode[] = [
  { defaultOpen: true, label: "A", lazy: true, value: "a" },
  {
    children: [{ defaultOpen: true, label: "A", lazy: true, value: "a" }],
    label: "B",
    value: "b",
  },
  { label: "C", lazy: true, value: "c" },
];

describe(useQueryMenuOpen, () => {
  it("starts with the default branches open, loading each lazy value once", () => {
    const onExpand = vi.fn<(value: string) => void>();
    const { result } = renderHook(() => useQueryMenuOpen(ITEMS, onExpand));

    expect(result.current.open).toStrictEqual(["a", "b\u001Fa"]);
    expect(onExpand).toHaveBeenCalledExactlyOnceWith("a");
  });

  it("opens a row by its key, loading a lazy one, and closes it", () => {
    const onExpand = vi.fn<(value: string) => void>();
    const { result } = renderHook(() => useQueryMenuOpen(ITEMS, onExpand));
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

    toggle();

    expect(result.current.open).toContain("c");
    expect(onExpand).toHaveBeenLastCalledWith("c");

    toggle();

    expect(result.current.open).not.toContain("c");
    expect(onExpand).toHaveBeenCalledTimes(2);
  });

  it("opens defaults that arrive later, loading a lazy one once", () => {
    const onExpand = vi.fn<(value: string) => void>();
    const { rerender, result } = renderHook(
      (items: readonly QueryMenuNode[]) => useQueryMenuOpen(items, onExpand),
      { initialProps: [] as readonly QueryMenuNode[] },
    );

    expect(result.current.open).toStrictEqual([]);

    rerender(ITEMS);
    rerender([...ITEMS]);

    expect(result.current.open).toStrictEqual(["a", "b\u001Fa"]);
    expect(onExpand).toHaveBeenCalledExactlyOnceWith("a");
  });

  it("keeps a default the reader closed closed as items change", () => {
    const { rerender, result } = renderHook(
      (items: readonly QueryMenuNode[]) => useQueryMenuOpen(items, undefined),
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
      useQueryMenuOpen(
        [{ children: [{ label: "D", value: "d" }], label: "B", value: "b" }],
        undefined,
        ["d"],
      ),
    );

    expect(result.current.open).toStrictEqual(["b"]);
  });
});
