import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuFocus } from "./use-query-menu-focus";

import type { QueryMenuRow } from "../../query-menu-tree.types";

// 🔐 Private Constants

const ROWS: readonly QueryMenuRow[] = ["even", "odd"].map((value) => ({
  depth: 0,
  isBranch: false,
  isExpanded: false,
  key: value,
  node: { label: value, value },
  parent: undefined,
}));

/** No modifier held. */
const MODIFIERS = {
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
};

describe(useQueryMenuFocus, () => {
  it("starts on the first row, and follows a move to a row shown", () => {
    const { result } = renderHook(() => useQueryMenuFocus(ROWS));

    expect(result.current.activeKey).toBe("even");

    act(() => {
      result.current.moveTo("odd");
    });

    expect(result.current.activeKey).toBe("odd");

    act(() => {
      result.current.setActive("gone");
    });

    expect(result.current.activeKey).toBe("even");
  });

  it("moves on an arrow, presses on Enter and leaves other keys", () => {
    const press = vi.fn<(row: QueryMenuRow, isCheck: boolean) => void>();
    const { result } = renderHook(() => useQueryMenuFocus(ROWS));
    const [first] = ROWS;
    const typed = (key: string): boolean => {
      const preventDefault = vi.fn<() => void>();

      act(() => {
        if (first !== undefined) {
          result.current.followKey(
            { ...MODIFIERS, key, preventDefault },
            first,
            press,
          );
        }
      });

      return preventDefault.mock.calls.length > 0;
    };

    expect(typed("x")).toBe(false);
    expect(typed("ArrowDown")).toBe(true);
    expect(result.current.activeKey).toBe("odd");
    expect(typed("Enter")).toBe(true);
    expect(press).toHaveBeenCalledExactlyOnceWith(first, false);
  });
});
