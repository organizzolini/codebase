import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createMotionState } from "../../../../../../../testing/browser/skyfield-motion";
import { createSkyfieldOptions } from "../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldCameraRedraw } from "./use-skyfield-camera-redraw";

import type { SkyfieldMotionState } from "../../use-skyfield-camera.types";

const TARGET = {
  active: false,
  altitudeDegrees: 45,
  focus: undefined,
  focusZoom: undefined,
  longitudeDegrees: -74,
  zoom: 1,
};

/** What the redraw of a dome, before any sky, takes. */
function toParameters(
  motion: SkyfieldMotionState,
): Parameters<typeof useSkyfieldCameraRedraw>[0] {
  return {
    motionReference: { current: motion },
    options: createSkyfieldOptions({ interactive: true }),
    renderMotionFrame: vi.fn<() => void>(),
    sky: undefined,
    startMotionLoop: vi.fn<() => void>(),
    symbols: "emojis",
    target: TARGET,
  };
}

describe(useSkyfieldCameraRedraw, () => {
  it("returns its result", () => {
    const motion = createMotionState();
    const parameters = toParameters(motion);
    const { result } = renderHook(() => useSkyfieldCameraRedraw(parameters));

    expect(result.current).toStrictEqual({});
    expect(motion.options).toBe(parameters.options);
    expect(motion.symbols).toBe("emojis");
    expect(parameters.renderMotionFrame).toHaveBeenCalledWith(motion);
  });

  it("lets go of the layout's bodies and leaves the backdrop to drift", () => {
    const motion = {
      ...createMotionState(),
      currentSidereal: 120,
      initialized: true,
      targetSidereal: 120,
    };
    const parameters = toParameters(motion);
    renderHook(() => useSkyfieldCameraRedraw(parameters));

    expect(parameters.startMotionLoop).toHaveBeenCalledWith(motion);
    expect(motion.initialized).toBe(false);
  });
});
