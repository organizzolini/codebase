import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldIncomingSky } from "./use-skyfield-incoming-sky";

const { syncIncomingSky } = renderHook(() => useSkyfieldIncomingSky()).result
  .current;

import { useSkyfieldMotion } from "../../use-skyfield-motion";

import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../../../use-skyfield-camera.types";
/** The motion state the motion hook starts with. */
function createInitialMotionState(
  target: SkyfieldCameraState,
): SkyfieldMotionState {
  return renderHook(() => useSkyfieldMotion({ target })).result.current
    .motionReference.current;
}

describe(useSkyfieldIncomingSky, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldIncomingSky());

    expect(result.current).toStrictEqual({
      beginTransition: expect.any(Function) as unknown,
      syncIncomingSky: expect.any(Function) as unknown,
    });
  });

  it("lets go of the layout's bodies and leaves the backdrop to drift", () => {
    const target = {
      active: false,
      altitudeDegrees: 90,
      longitudeDegrees: -74,
      zoom: 0.4,
    };
    const motion = {
      ...createInitialMotionState(target),
      currentSidereal: 120,
      initialized: true,
      targetSidereal: 120,
    };

    expect(syncIncomingSky(undefined, motion, target)).toBe(true);
    expect(motion.initialized).toBe(false);
  });
});
