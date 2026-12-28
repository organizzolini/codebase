import { act, renderHook } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../testing/browser/recording-context";
import { createSkyfieldFrame } from "../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldIcons } from "./hooks/use-skyfield-icons/use-skyfield-icons";
import { useSkyfieldPaint } from "./use-skyfield-paint";

const { loadSkyfieldIcon } = renderHook(() => useSkyfieldIcons()).result
  .current;

const properties = {
  frame: createSkyfieldFrame(),
  shapes: [],
};

describe(useSkyfieldPaint, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldPaint(properties));

    expect(result.current).toStrictEqual({
      canvasReference: { current: null },
    });
  });

  it("repaints for an icon that arrives before it has subscribed", () => {
    const image = document.createElement("img");

    // `new Image()` answers with what the stubbed function returns.
    /** Every new image is the one the test watches. */
    function createImage(): HTMLImageElement {
      return image;
    }

    vi.stubGlobal("Image", createImage);

    const recording = installRecordingContext();
    const view = renderHook(() => {
      const painted = useSkyfieldPaint(properties);

      painted.canvasReference.current ??= document.createElement("canvas");

      // As a first paint does, before any passive effect has run.
      useLayoutEffect(() => {
        loadSkyfieldIcon("early.svg");
        image.dispatchEvent(new Event("load"));
      }, []);

      return painted;
    });

    // The load repainted the canvas.
    expect(view.result.current.canvasReference.current?.width).toBe(800);
    expect(recording.named("clearRect").length).toBeGreaterThan(0);

    vi.unstubAllGlobals();
  });

  it("repaints at a new pixel ratio, and stops listening with the canvas", () => {
    const listeners = new Set<() => void>();

    vi.spyOn(globalThis, "matchMedia").mockReturnValue({
      addEventListener: (_type: string, listener: () => void) => {
        listeners.add(listener);
      },
      matches: false,
      removeEventListener: (_type: string, listener: () => void) => {
        listeners.delete(listener);
      },
    } as unknown as MediaQueryList);
    installRecordingContext();
    vi.stubGlobal("devicePixelRatio", 1);
    const canvas = document.createElement("canvas");
    const view = renderHook(() => {
      const painted = useSkyfieldPaint(properties);

      painted.canvasReference.current ??= canvas;

      return painted;
    });

    expect(canvas.width).toBe(800);

    vi.stubGlobal("devicePixelRatio", 2);
    act(() => {
      // A copy: each listener joins the set again as it subscribes again.
      const subscribed = [...listeners];

      for (const listener of subscribed) {
        listener();
      }
    });

    expect(canvas.width).toBe(1600);

    view.unmount();

    expect(listeners.size).toBe(0);

    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
});
