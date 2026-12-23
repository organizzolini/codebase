import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { listRows } from "../../../../query-menu-tree.utilities";

import { useQueryOptionEllipsis } from "./use-query-option-ellipsis";

import type { KeyboardEvent } from "react";

const SHARED = {
  limit: undefined,
  onValueChange: vi.fn<(value: string[]) => void>(),
  picked: [],
  verb: "Filter",
};
const [BRANCH, LEAF] = listRows(
  [
    { children: [{ label: "One", value: "one" }], label: "A", value: "a" },
    { label: "B", value: "b" },
  ],
  { open: [], query: "" },
);

/** A key press the hook can read. */
function press(key: string): KeyboardEvent {
  return { key, preventDefault: vi.fn<() => void>() } as never;
}

describe(useQueryOptionEllipsis, () => {
  it("opens a branch's menu from its key only", () => {
    const { result } = renderHook(() =>
      useQueryOptionEllipsis(BRANCH as never, SHARED),
    );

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
    const { result } = renderHook(() =>
      useQueryOptionEllipsis(LEAF as never, SHARED),
    );

    expect(result.current.ellipsis).toBeUndefined();
    expect(result.current.openFromKey(press("ContextMenu"))).toBe(false);
  });
});
