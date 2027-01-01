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
  animates = false,
): Parameters<typeof useSkyfieldCameraRedraw>[0] {
  return {
    motionReference: { current: motion },
    options: createSkyfieldOptions({ interactive: true }),
    receiveMap: vi.fn<() => void>(),
    receiveSky: vi.fn<() => boolean>(() => animates),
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
    expect(parameters.receiveMap).toHaveBeenCalledWith(
      motion,
      parameters.options,
      TARGET,
    );
    expect(parameters.renderMotionFrame).toHaveBeenCalledWith(motion);
  });

  it.each([true, false])(
    "runs the loop for a sky that animates (%s)",
    (animates) => {
      const motion = createMotionState();
      const parameters = toParameters(motion, animates);

      renderHook(() => useSkyfieldCameraRedraw(parameters));

      expect(parameters.receiveSky).toHaveBeenCalledWith(
        motion,
        undefined,
        TARGET,
      );
      expect(parameters.startMotionLoop).toHaveBeenCalledTimes(
        animates ? 1 : 0,
      );
    },
  );
});
