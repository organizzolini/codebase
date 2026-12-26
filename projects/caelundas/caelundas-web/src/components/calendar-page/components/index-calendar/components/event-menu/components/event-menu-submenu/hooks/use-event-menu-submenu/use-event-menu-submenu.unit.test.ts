import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEventMenuSubmenu } from "./use-event-menu-submenu";

describe(useEventMenuSubmenu, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventMenuSubmenu());

    expect(result.current).toStrictEqual({
      renderTimingItem: expect.any(Function),
      toEventAttributeChanges: expect.any(Function),
      toEventAttributeTree: expect.any(Function),
    });
  });

  it("nests value rows under their field row and computes unique selection changes", () => {
    const { result } = renderHook(() => useEventMenuSubmenu());
    const onSelect = vi.fn<() => void>();
    const items = [
      {
        checked: false,
        depth: 0,
        disabled: true,
        id: "sign",
        label: "Sign",
        onSelect,
      },
      {
        checked: false,
        count: { picked: 1, total: 2 },
        depth: 1,
        id: "leo",
        label: "Leo",
        onSelect,
      },
      { checked: true, depth: 1, id: "aries", label: "Aries", onSelect },
    ];
    const tree = result.current.toEventAttributeTree(items);

    expect(tree).toHaveLength(1);
    expect(tree[0]?.children?.map((node) => node.label)).toStrictEqual([
      "Leo",
      "Aries",
    ]);
    expect(
      result.current.toEventAttributeChanges(items, ["sign", "leo"]),
    ).toStrictEqual([
      { checked: true, id: "leo" },
      { checked: false, id: "aries" },
    ]);
  });
});
