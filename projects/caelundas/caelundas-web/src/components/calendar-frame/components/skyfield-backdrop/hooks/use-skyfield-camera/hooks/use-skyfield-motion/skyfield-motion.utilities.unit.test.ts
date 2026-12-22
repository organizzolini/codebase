import { describe, expect, it } from "vitest";

import { syncIncomingSky } from "./skyfield-motion.utilities";

describe("skyfield-motion.utilities", () => {
  it("resets the motion state instead of animating outside the skyfield layout", () => {
    const target = {
      active: false,
      altitudeDegrees: 90,
      longitudeDegrees: -74,
      zoom: 0.4,
    };
    const motion = {
      appliedAspectTimeMs: undefined,
      camera: target,
      currentBodies: new Map(),
      currentSidereal: 120,
      focus: undefined,
      focusZoom: undefined,
      followPose: undefined,
      frameId: 0,
      initialized: true,
      lockedRangeStartMs: undefined,
      released: false,
      targetBodies: new Map(),
      targetCamera: target,
      targetSidereal: 120,
    };

    expect(syncIncomingSky(null, motion, target)).toBe(false);
    expect(motion.initialized).toBe(false);
  });
});
