import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useMenuClick } from "./use-menu-click";

import type { KeyboardEvent, MouseEvent } from "react";

describe(useMenuClick, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMenuClick());

    expect(result.current).toStrictEqual({
      keepMenuKeys: expect.any(Function),
      stopMenuClick: expect.any(Function),
    });
  });

  it("stops the click from reaching the event the menu opened on", () => {
    const { result } = renderHook(() => useMenuClick());
    const stopPropagation = vi.fn<() => void>();

    result.current.stopMenuClick({ stopPropagation } as unknown as MouseEvent);

    expect(stopPropagation).toHaveBeenCalledExactlyOnceWith();
  });

  it.each([
    { key: "e", stops: 1, value: "" },
    { key: "ArrowLeft", stops: 1, value: "can" },
    { key: "ArrowLeft", stops: 0, value: "" },
    { key: "Escape", stops: 0, value: "" },
  ])("stops $key with $value typed $stops times", ({ key, stops, value }) => {
    const { result } = renderHook(() => useMenuClick());
    const stopPropagation = vi.fn<() => void>();
    const target = document.createElement("input");
    target.value = value;

    result.current.keepMenuKeys({
      defaultPrevented: false,
      key,
      stopPropagation,
      target,
    } as unknown as KeyboardEvent);

    expect(stopPropagation).toHaveBeenCalledTimes(stops);
  });
});
