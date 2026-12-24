import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
});
