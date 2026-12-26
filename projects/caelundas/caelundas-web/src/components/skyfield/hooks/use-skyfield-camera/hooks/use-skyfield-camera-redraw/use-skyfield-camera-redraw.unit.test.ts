import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSkyfieldOptions } from "../../../../../../../testing/browser/skyfield-scene";
import { useSkyfieldMotion } from "../use-skyfield-motion/use-skyfield-motion";

import { useSkyfieldCameraRedraw } from "./use-skyfield-camera-redraw";

const TARGET = {
  active: false,
  altitudeDegrees: 45,
  focus: undefined,
  focusZoom: undefined,
  longitudeDegrees: -74,
  zoom: 1,
};

describe(useSkyfieldCameraRedraw, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldCameraRedraw({
        motionReference: useSkyfieldMotion({ target: TARGET }).motionReference,
        options: createSkyfieldOptions(),
        sky: undefined,
        symbols: "glyphs",
        target: TARGET,
      }),
    );

    expect(result.current).toStrictEqual({});
  });
});
