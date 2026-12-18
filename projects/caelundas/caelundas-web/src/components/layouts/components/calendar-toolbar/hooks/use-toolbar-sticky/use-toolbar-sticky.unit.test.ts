import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useToolbarSticky } from "./use-toolbar-sticky";

describe(useToolbarSticky, () => {
  it("pins no more than one strip's height of the toolbar when enabled", () => {
    const { result } = renderHook(() => useToolbarSticky(true));

    expect(result.current.style).toMatchObject({
      position: "sticky",
      top: 0,
    });
  });

  it("leaves the toolbar where it is when not enabled", () => {
    const { result } = renderHook(() => useToolbarSticky(false));

    expect(result.current.style).toBeUndefined();
  });

  it("clips the layout beneath at the toolbar's bottom edge", () => {
    const bar = document.createElement("div");
    const layout = document.createElement("div");

    document.body.append(bar, layout);
    vi.spyOn(bar, "getBoundingClientRect").mockReturnValue({
      bottom: 48,
      height: 300,
    } as DOMRect);
    vi.spyOn(layout, "getBoundingClientRect").mockReturnValue({
      top: -100,
    } as DOMRect);

    const { rerender, result } = renderHook(
      ({ enabled }) => useToolbarSticky(enabled),
      { initialProps: { enabled: false } },
    );

    result.current.reference.current = bar;
    rerender({ enabled: true });

    expect(layout.style.clipPath).toContain("148");

    rerender({ enabled: false });

    expect(layout.style.clipPath).toBe("");
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useToolbarSticky(false));

    expect(result.current).toStrictEqual({
      reference: { current: null },
      style: undefined,
    });
  });
});
