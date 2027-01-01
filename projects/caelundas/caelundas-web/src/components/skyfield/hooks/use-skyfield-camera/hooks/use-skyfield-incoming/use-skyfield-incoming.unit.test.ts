import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createMotionState } from "../../../../../../../testing/browser/skyfield-motion";

import { useSkyfieldIncoming } from "./use-skyfield-incoming";

const TARGET = {
  active: false,
  altitudeDegrees: 45,
  focus: undefined,
  focusZoom: undefined,
  longitudeDegrees: -74,
  zoom: 1,
};

describe(useSkyfieldIncoming, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldIncoming());

    expect(result.current).toStrictEqual({
      receiveMap: expect.any(Function),
      receiveSky: expect.any(Function),
    });
  });

  it("lets go of the layout's bodies and leaves the backdrop to drift", () => {
    const motion = {
      ...createMotionState(),
      currentSidereal: 120,
      initialized: true,
    };
    const { receiveSky } = renderHook(() => useSkyfieldIncoming()).result
      .current;

    expect(receiveSky(motion, undefined, TARGET)).toBe(true);
    expect(motion.initialized).toBe(false);
  });

  it("holds the Skyfield layout still until it has a sky", () => {
    const { receiveSky } = renderHook(() => useSkyfieldIncoming()).result
      .current;

    expect(
      receiveSky(createMotionState(), undefined, { ...TARGET, active: true }),
    ).toBe(false);
  });
});
