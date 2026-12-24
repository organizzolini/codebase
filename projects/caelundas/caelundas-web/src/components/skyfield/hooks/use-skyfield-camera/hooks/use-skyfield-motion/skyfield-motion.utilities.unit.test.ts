import { describe, expect, it } from "vitest";

import {
  createInitialMotionState,
  syncIncomingSky,
} from "./skyfield-motion.utilities";

describe("skyfield-motion.utilities", () => {
  it("resets the motion state instead of animating outside the skyfield layout", () => {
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

    expect(syncIncomingSky(undefined, motion, target)).toBe(false);
    expect(motion.initialized).toBe(false);
  });
});
