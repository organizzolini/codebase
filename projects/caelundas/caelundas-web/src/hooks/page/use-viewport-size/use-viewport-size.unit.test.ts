import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  UNMEASURED_HEIGHT,
  UNMEASURED_WIDTH,
} from "../../../components/layout-states/virtual-list/virtual-list.constants";

import { useViewportSize } from "./use-viewport-size";

describe(useViewportSize, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useViewportSize(null));

    expect(result.current).toStrictEqual({
      viewportHeight: expect.any(Number),
      viewportWidth: expect.any(Number),
    });
  });

  it("assumes a phone's screen of rows until it is measured", () => {
    const { result } = renderHook(() => useViewportSize(null));

    expect(result.current).toStrictEqual({
      viewportHeight: UNMEASURED_HEIGHT,
      viewportWidth: UNMEASURED_WIDTH,
    });
  });

  it("takes the size a resize reports", () => {
    let report: ResizeObserverCallback | undefined;

    vi.stubGlobal(
      "ResizeObserver",
      class {
        public constructor(callback: ResizeObserverCallback) {
          report = callback;
        }

        public disconnect(): void {}

        public observe(): void {}
      },
    );

    const element = document.createElement("div");
    const { result } = renderHook(() => useViewportSize(element));

    Object.defineProperty(element, "clientHeight", { value: 300 });
    Object.defineProperty(element, "clientWidth", { value: 500 });
    act(() => {
      report?.(
        [{ target: element }] as unknown as ResizeObserverEntry[],
        {} as never,
      );
    });

    expect(result.current).toStrictEqual({
      viewportHeight: 300,
      viewportWidth: 500,
    });
  });

  it("returns the same size across a rerender", () => {
    const { rerender, result } = renderHook(() => useViewportSize(null));
    const first = result.current;

    rerender();

    expect(result.current.viewportHeight).toBe(first.viewportHeight);
    expect(result.current.viewportWidth).toBe(first.viewportWidth);
  });
});
