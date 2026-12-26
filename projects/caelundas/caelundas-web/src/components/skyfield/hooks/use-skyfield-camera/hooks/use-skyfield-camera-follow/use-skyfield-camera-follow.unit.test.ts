import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldMotion } from "../use-skyfield-motion/use-skyfield-motion";

import { useSkyfieldCameraFollow } from "./use-skyfield-camera-follow";

const TARGET = {
  active: false,
  altitudeDegrees: 45,
  focus: undefined,
  focusZoom: undefined,
  longitudeDegrees: -74,
  zoom: 1,
};

describe(useSkyfieldCameraFollow, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldCameraFollow({
        motionReference: useSkyfieldMotion({ target: TARGET }).motionReference,
        target: TARGET,
      }),
    );

    expect(result.current).toStrictEqual({});
  });
});
