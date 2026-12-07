import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuOptionSubmenu } from "./use-query-menu-option-submenu";

describe(useQueryMenuOptionSubmenu, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuOptionSubmenu());

    expect(result.current).toStrictEqual({
      renderTimingItem: expect.any(Function),
      toEventTagChanges: expect.any(Function),
      toEventTagTree: expect.any(Function),
    });
  });

  it("nests indented tag rows and computes unique selection changes", () => {
    const { result } = renderHook(() => useQueryMenuOptionSubmenu());
    const onSelect = vi.fn<() => void>();
    const items = [
      {
        checked: false,
        depth: 0,
        disabled: true,
        id: "root",
        label: "Sign",
        onSelect,
      },
      {
        checked: false,
        count: { picked: 1, total: 2 },
        depth: 1,
        id: "transit",
        label: "Transit",
        onSelect,
      },
      { checked: true, depth: 2, id: "full", label: "Full", onSelect },
    ];
    const tree = result.current.toEventTagTree(items);

    expect(tree).toHaveLength(1);
    expect(tree[0]?.children?.[0]?.children?.[0]?.label).toBe("Full");
    expect(result.current.toEventTagChanges(items, ["0", "1"])).toStrictEqual([
      { checked: true, id: "transit" },
      { checked: false, id: "full" },
    ]);
  });
});
