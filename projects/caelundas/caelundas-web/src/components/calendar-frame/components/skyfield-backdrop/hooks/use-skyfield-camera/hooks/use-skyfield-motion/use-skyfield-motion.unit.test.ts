import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldMotion } from "./use-skyfield-motion";

describe(useSkyfieldMotion, () => {
  it("returns its result", () => {
    const target = {
      active: false,
      altitudeDegrees: 90,
      longitudeDegrees: -74,
      zoom: 0.4,
    };
    const { result } = renderHook(() => useSkyfieldMotion({ target }));

    expect(result.current).toStrictEqual({
      motionReference: {
        current: {
          appliedAspectTimeMs: undefined,
          camera: target,
          currentBodies: new Map(),
          currentSidereal: undefined,
          frameId: 0,
          initialized: false,
          lockedRangeStartMs: undefined,
          targetBodies: new Map(),
          targetCamera: target,
          targetSidereal: undefined,
        },
      },
    });
  });
});
