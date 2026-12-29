import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldMotion } from "./use-skyfield-motion";

describe(useSkyfieldMotion, () => {
  it("returns its result", () => {
    const target = {
      active: false,
      altitudeDegrees: 90,
      longitudeDegrees: -74,
      zoom: 0.4,
    };
    const { result } = renderHook(() =>
      useSkyfieldMotion({ startMotionLoop: vi.fn(), target }),
    );

    expect(result.current).toStrictEqual({
      motionReference: {
        current: {
          almanac: undefined,
          bodyDetails: new Map(),
          camera: target,
          currentBodies: new Map(),
          currentSidereal: undefined,
          focus: undefined,
          focusZoom: undefined,
          followPose: undefined,
          frameId: 0,
          initialized: false,
          lockedRangeStartMs: undefined,
          options: undefined,
          released: false,
          sky: undefined,
          symbols: "glyphs",
          targetBodies: new Map(),
          targetCamera: target,
          targetSidereal: undefined,
          transition: undefined,
          viewport: undefined,
        },
      },
    });
  });
});
