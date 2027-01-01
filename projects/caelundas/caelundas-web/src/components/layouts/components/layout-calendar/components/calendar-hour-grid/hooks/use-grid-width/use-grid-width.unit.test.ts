import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HOURS_ATTRIBUTE } from "../../calendar-hour-grid.constants";

import { useGridWidth } from "./use-grid-width";

/** A grid whose hours are as wide as told. */
function createGrid(width: { current: number }): HTMLDivElement {
  const root = document.createElement("div");
  const hours = document.createElement("div");

  hours.setAttribute(HOURS_ATTRIBUTE, "");
  Object.defineProperty(hours, "clientWidth", { get: () => width.current });
  root.append(hours);

  return root;
}

describe(useGridWidth, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useGridWidth({ current: null }));

    expect(result.current).toStrictEqual({ pageWidth: 1024, width: 0 });
  });

  it("measures the hours, and again as they change", () => {
    const observers: (() => void)[] = [];
    const disconnect = vi.fn<() => void>();

    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          observers.push(callback);
        }
        disconnect = disconnect;
        observe = vi.fn<() => void>();
        unobserve = vi.fn<() => void>();
      },
    );

    const width = { current: 900 };
    const root = { current: createGrid(width) };
    const { result, unmount } = renderHook(() => useGridWidth(root));

    expect(result.current).toStrictEqual({ pageWidth: 900, width: 900 });

    width.current = 600;
    act(() => {
      observers[0]?.();
    });

    expect(result.current.width).toBe(600);

    unmount();

    expect(disconnect).toHaveBeenCalledExactlyOnceWith();
  });
});
