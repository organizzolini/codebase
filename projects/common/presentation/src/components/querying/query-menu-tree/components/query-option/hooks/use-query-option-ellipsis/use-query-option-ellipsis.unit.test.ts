import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryOptionEllipsis } from "./use-query-option-ellipsis";

import type { QueryMenuRow } from "../../../../query-menu-tree.types";
import type { MenuKeyEvent } from "./use-query-option-ellipsis.types";
import { useMenuRows } from "../../../../hooks/use-menu-rows/use-menu-rows";

const { listRows } = renderHook(() => useMenuRows()).result.current;

const SHARED = {
  limit: undefined,
  onValueChange: vi.fn<(value: string[]) => void>(),
  picked: [],
  verb: "Filter",
};
const NO_ROW: QueryMenuRow = {
  depth: 0,
  isBranch: false,
  isExpanded: false,
  key: "",
  node: { label: "", value: "" },
  parent: undefined,
};
const [BRANCH = NO_ROW, LEAF = NO_ROW] = listRows(
  [
    { children: [{ label: "One", value: "one" }], label: "A", value: "a" },
    { label: "B", value: "b" },
  ],
  { open: [], query: "" },
).rows;

/** A key press the hook can read. */
function press(key: string): MenuKeyEvent {
  return { key, preventDefault: vi.fn<() => void>(), shiftKey: false };
}

describe(useQueryOptionEllipsis, () => {
  it("opens a branch's menu from its key only", () => {
    const { result } = renderHook(() => useQueryOptionEllipsis(BRANCH, SHARED));

    act(() => {
      expect(result.current.openFromKey(press("Enter"))).toBe(false);
    });

    expect(result.current.isOpen).toBe(false);

    act(() => {
      expect(result.current.openFromKey(press("ContextMenu"))).toBe(true);
    });

    expect(result.current.isOpen).toBe(true);
  });

  it("has none for a leaf", () => {
    const { result } = renderHook(() => useQueryOptionEllipsis(LEAF, SHARED));

    expect(result.current.ellipsis).toBeUndefined();
    expect(result.current.openFromKey(press("ContextMenu"))).toBe(false);
  });
});
