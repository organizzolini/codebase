import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createMotionState } from "../../../../../../../testing/browser/skyfield-motion";
import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";

import { useSkyfieldCameraFollow } from "./use-skyfield-camera-follow";

const TARGET = {
  active: true,
  altitudeDegrees: 45,
  focus: undefined,
  focusZoom: undefined,
  longitudeDegrees: -74,
  zoom: 1,
};

describe(useSkyfieldCameraFollow, () => {
  it("returns its result", () => {
    const { publishLiveSkyfieldCamera } = renderHook(() => useSkyfieldStore())
      .result.current;
    const motionReference = { current: createMotionState() };
    const renderMotionFrame = vi.fn<() => void>();
    const startMotionLoop = vi.fn<() => void>();
    const { result, unmount } = renderHook(() =>
      useSkyfieldCameraFollow({
        createPlaybackListener: () => vi.fn<() => void>(),
        motionReference,
        renderMotionFrame,
        startMotionLoop,
        target: TARGET,
      }),
    );
    const pose = { altitudeDegrees: 60, longitudeDegrees: -64, zoom: 0.5 };

    act(() => {
      publishLiveSkyfieldCamera(pose);
    });

    expect(result.current).toStrictEqual({});
    expect(motionReference.current.camera).toStrictEqual({
      ...pose,
      active: true,
    });
    expect(motionReference.current.released).toBe(true);
    expect(renderMotionFrame).toHaveBeenCalledWith(motionReference.current);

    act(() => {
      publishLiveSkyfieldCamera(pose, "follow");
    });
    unmount();

    expect(motionReference.current.released).toBe(false);
  });
});
