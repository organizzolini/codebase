import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createMotionState } from "../../../../../../../../../testing/browser/skyfield-motion";
import { createSkyfieldOptions } from "../../../../../../../../../testing/browser/skyfield-scene";
import { setReducedMotion } from "../../../../../../../../../testing/browser/viewport";
import { useSkyfieldStore } from "../../../../../use-skyfield-store/use-skyfield-store";
import { useSkyfieldMotionLoop } from "../use-skyfield-motion-loop/use-skyfield-motion-loop";

import { useSkyfieldEasing } from "./use-skyfield-easing";

import type {
  SkyfieldDrawn,
  SkyfieldMotionState,
} from "../../../../use-skyfield-camera.types";

const { driftSidereal } = renderHook(() => useSkyfieldEasing()).result.current;
const { renderMotionFrame } = renderHook(() => useSkyfieldMotionLoop()).result
  .current;
const { getSkyfieldDrawing } = renderHook(() => useSkyfieldStore()).result
  .current;

/** What a frame of the motion publishes for the canvas. */
function draw(motion: SkyfieldMotionState): SkyfieldDrawn | undefined {
  renderMotionFrame(motion);

  return getSkyfieldDrawing();
}

describe(useSkyfieldEasing, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldEasing());

    expect(result.current).toStrictEqual({
      advanceTransition: expect.any(Function) as unknown,
      driftSidereal: expect.any(Function) as unknown,
      easeMotion: expect.any(Function) as unknown,
      prefersReducedMotion: expect.any(Function) as unknown,
      shortestAngleDelta: expect.any(Function) as unknown,
    });
  });

  describe("driftSidereal", () => {
    it("turns the middle of the window at the link's speed", () => {
      const motion = createMotionState({ pixelsPerSecond: 3 });
      const { origin } = draw(motion)?.frame ?? { origin: { y: Number.NaN } };

      expect(driftSidereal(motion, 2)).toBe(false);
      expect(motion.currentSidereal).toBeCloseTo(
        120 + ((2 * 3) / (300 - origin.y)) * (180 / Math.PI),
        9,
      );
    });

    it.each([
      ["without a sky", undefined],
      [
        "about a pole below the window's middle",
        { bottomAltitudeDegrees: 45, latitudeDegrees: 40 },
      ],
    ])("stays still %s", (_case, options) => {
      const motion = createMotionState(options);

      expect(driftSidereal(motion, 1)).toBe(true);
      expect(motion.currentSidereal).toBe(120);
    });

    it("stays still on a sky the Skyfield layout left behind", () => {
      const motion = createMotionState({ interactive: true });

      motion.options = createSkyfieldOptions();

      expect(driftSidereal(motion, 1)).toBe(true);
    });

    it("stays still under reduced motion", () => {
      setReducedMotion(true);

      expect(driftSidereal(createMotionState({}), 1)).toBe(true);
    });
  });
});
