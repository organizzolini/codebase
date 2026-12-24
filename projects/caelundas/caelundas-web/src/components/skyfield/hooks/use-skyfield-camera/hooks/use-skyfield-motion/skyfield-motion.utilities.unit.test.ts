import { describe, expect, it } from "vitest";

import {
  createInitialMotionState,
  syncIncomingSky,
} from "./skyfield-motion.utilities";

describe("skyfield-motion.utilities", () => {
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
