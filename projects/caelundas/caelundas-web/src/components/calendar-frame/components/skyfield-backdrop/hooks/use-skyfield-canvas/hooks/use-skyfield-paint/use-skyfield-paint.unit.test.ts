import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStyle,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { readSkyfieldIconLoads } from "./hooks/use-skyfield-marks/skyfield-mark.utilities";
import { useSkyfieldPaint } from "./use-skyfield-paint";

const properties = {
  drift: false,
  frame: createSkyfieldFrame(),
  hidden: false,
  scene: createSkyfieldScene(),
  style: createSkyfieldStyle(),
};

describe(useSkyfieldPaint, () => {
  it("returns its result", () => {
    installRecordingContext();

    const canvasReference = { current: document.createElement("canvas") };
    const { result } = renderHook(() =>
      useSkyfieldPaint({ ...properties, canvasReference }),
    );

    // The count is of every icon since the page loaded.
    expect(result.current).toStrictEqual({
      iconsLoaded: readSkyfieldIconLoads(),
    });
    expect(canvasReference.current.width).toBe(800);
  });

  it("paints nothing in a hidden tab", () => {
    const recording = installRecordingContext();
    const canvasReference = { current: document.createElement("canvas") };

    renderHook(() =>
      useSkyfieldPaint({ ...properties, canvasReference, hidden: true }),
    );

    expect(recording.named("clearRect")).toHaveLength(0);
  });
});
