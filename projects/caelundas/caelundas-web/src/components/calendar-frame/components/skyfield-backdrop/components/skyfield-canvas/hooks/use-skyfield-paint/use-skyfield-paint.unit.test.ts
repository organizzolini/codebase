import { renderHook } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import { createSkyfieldFrame } from "../../../../../../../../../testing/browser/skyfield-scene";

import { loadSkyfieldIcon } from "./skyfield-icon.utilities";
import { useSkyfieldPaint } from "./use-skyfield-paint";

const properties = {
  drawn: createSkyfieldFrame(),
  drift: false,
  frame: createSkyfieldFrame(),
  period: 100,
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
});
