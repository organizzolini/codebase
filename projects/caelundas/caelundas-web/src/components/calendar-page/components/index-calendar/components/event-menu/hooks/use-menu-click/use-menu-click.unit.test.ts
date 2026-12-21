import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useMenuClick } from "./use-menu-click";

import type { MouseEvent } from "react";

describe(useMenuClick, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMenuClick());

    expect(result.current).toStrictEqual({
      stopMenuClick: expect.any(Function),
    });
  });

  it("stops the click from reaching the event the menu opened on", () => {
    const { result } = renderHook(() => useMenuClick());
    const stopPropagation = vi.fn<() => void>();

    result.current.stopMenuClick({ stopPropagation } as unknown as MouseEvent);

    expect(stopPropagation).toHaveBeenCalledExactlyOnceWith();
  });
});
