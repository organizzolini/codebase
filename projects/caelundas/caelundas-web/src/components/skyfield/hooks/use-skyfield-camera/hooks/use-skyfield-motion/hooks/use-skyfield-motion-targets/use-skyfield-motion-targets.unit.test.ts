import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  createMotionState,
  SUN,
} from "../../../../../../../../../testing/browser/skyfield-motion";
import { useSkyfieldPlayback } from "../../../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../../../use-skyfield-store/use-skyfield-store";

import { useSkyfieldMotionTargets } from "./use-skyfield-motion-targets";

const {
  readBodyTargets,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  shouldLockSidereal,
} = renderHook(() => useSkyfieldMotionTargets()).result.current;

const {
  clearSkyfieldPlaybackKeyframes,
  getSkyfieldPlaybackBracket,
  getSkyfieldPlaybackClockMs,
  playbackTools,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  storeSkyfieldPlaybackKeyframe,
} = renderHook(() => useSkyfieldPlayback()).result.current;
const { publishSkyfieldCameraPose, publishSkyfieldDrawing } = renderHook(() =>
  useSkyfieldStore(),
).result.current;

const reads = { getSkyfieldPlaybackBracket, getSkyfieldPlaybackClockMs };

describe(useSkyfieldMotionTargets, () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback(playbackTools);
    clearSkyfieldPlaybackKeyframes();
    publishSkyfieldDrawing();
    publishSkyfieldCameraPose();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldMotionTargets());

    expect(result.current).toStrictEqual({
      followedTarget: expect.any(Function) as unknown,
      readBodyTargets: expect.any(Function) as unknown,
      resetMotionState: expect.any(Function) as unknown,
      sampleAndApplyPlaybackFrame: expect.any(Function) as unknown,
      shouldLockSidereal: expect.any(Function) as unknown,
    });
  });

  it("samples playback only over the dome's sky and a bracket", () => {
    const dome = createMotionState({ interactive: true });
    const backdrop = createMotionState({});

    expect(sampleAndApplyPlaybackFrame(reads, dome)).toBe(false);

    setSkyfieldPlaybackRange(1000, 2000);
    storeSkyfieldPlaybackKeyframe({ bodies: [SUN], timeMs: 1000 });
    storeSkyfieldPlaybackKeyframe({ bodies: [SUN], timeMs: 2000 });

    expect(sampleAndApplyPlaybackFrame(reads, backdrop)).toBe(false);
    expect(sampleAndApplyPlaybackFrame(reads, dome)).toBe(true);
    expect(dome.currentBodies.get("sun")).toStrictEqual([2, 10]);
  });

  it("locks sidereal rotation during playback and same-range pauses", () => {
    const motion = createMotionState();

    expect(
      shouldLockSidereal(motion, {
        currentTimeMs: 1000,
        playing: true,
        rangeStartMs: 1000,
      }),
    ).toBe(true);
    expect(
      shouldLockSidereal(motion, {
        currentTimeMs: 2000,
        playing: false,
        rangeStartMs: 2000,
      }),
    ).toBe(false);
  });

  it("reads body targets and resets motion state", () => {
    expect(readBodyTargets([SUN])).toStrictEqual(new Map([["sun", [2, 10]]]));

    const motion = createMotionState();

    resetMotionState(motion);

    expect(motion.initialized).toBe(false);
    expect(motion.currentBodies.size).toBe(0);
    expect(motion.currentSidereal).toBeUndefined();
  });
});
