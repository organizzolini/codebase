import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuBox } from "./use-query-menu-box";

import type { KeyboardEvent } from "react";

describe(useQueryMenuBox, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuBox());

    expect(result.current).toStrictEqual({
      keepKey: expect.any(Function),
      toBoxClassName: expect.any(Function),
      toBoxDisabled: expect.any(Function),
      toBoxLabel: expect.any(Function),
    });
  });

  it("keeps Enter and Space on the box, and no other key", () => {
    const { keepKey } = renderHook(() => useQueryMenuBox()).result.current;
    const stopPropagation = vi.fn();

    keepKey({ key: "Enter", stopPropagation } as unknown as KeyboardEvent);
    keepKey({ key: " ", stopPropagation } as unknown as KeyboardEvent);
    keepKey({ key: "a", stopPropagation } as unknown as KeyboardEvent);

    expect(stopPropagation).toHaveBeenCalledTimes(2);
  });

  it("rounds a radio and grays a box that cannot be pressed", () => {
    const { toBoxClassName } = renderHook(() => useQueryMenuBox()).result
      .current;

    expect(toBoxClassName({ disabled: false, radio: true })).toContain(
      "rounded-full",
    );
    expect(toBoxClassName({ disabled: false, radio: false })).toContain(
      "cursor-pointer",
    );
    expect(toBoxClassName({ disabled: true, radio: false })).not.toContain(
      "cursor-pointer",
    );
  });

  it("takes a box that cannot be pressed out of the tab order", () => {
    const { toBoxDisabled } = renderHook(() => useQueryMenuBox()).result
      .current;

    expect(toBoxDisabled(true)).toStrictEqual({
      "aria-disabled": true,
      tabIndex: -1,
    });
    expect(toBoxDisabled(false)).toStrictEqual({
      "aria-disabled": undefined,
      tabIndex: 0,
    });
  });

  it("says it picks its parent", () => {
    const { toBoxLabel } = renderHook(() => useQueryMenuBox()).result.current;

    expect(toBoxLabel("Lunar")).toBe("Pick Lunar");
  });
});
