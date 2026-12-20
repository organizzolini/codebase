import { afterEach, describe, expect, it } from "vitest";

import {
  clearSkyfieldPlaybackKeyframes,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  storeSkyfieldPlaybackKeyframe,
} from "../use-skyfield/hooks/use-skyfield-playback/skyfield-playback.utilities";

import {
  findSkyfieldGroups,
  parseCameraMetrics,
  sampleAndApplyPlaybackFrame,
  shouldLockSidereal,
} from "./skyfield-camera.utilities";

import type { SkyfieldMotionState } from "./use-skyfield-camera.types";

function createMotionState(): SkyfieldMotionState {
  return {
    appliedAspectTimeMs: undefined,
    camera: {
      active: true,
      altitudeDegrees: 90,
      longitudeDegrees: -74,
      zoom: 0.4,
    },
    currentBodies: new Map(),
    currentSidereal: 120,
    frameId: 0,
    initialized: true,
    lockedRangeStartMs: 1000,
    targetBodies: new Map(),
    targetCamera: {
      active: true,
      altitudeDegrees: 90,
      longitudeDegrees: -74,
      zoom: 0.4,
    },
    targetSidereal: 120,
  };
}

describe("skyfield-camera.utilities", () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    clearSkyfieldPlaybackKeyframes();
  });

  it("finds mounted SVG groups and parses valid camera metrics", () => {
    const container = document.createElement("div");

    container.innerHTML =
      '<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800">' +
      '<g data-skyfield-spin="" data-skyfield-lst="120"></g></g></svg>';

    const groups = findSkyfieldGroups(container);

    expect(groups).toBeDefined();
    expect(
      groups === undefined
        ? undefined
        : parseCameraMetrics(groups.svg, groups.cameraGroup, groups.spinGroup),
    ).toStrictEqual({
      baseSidereal: 120,
      height: 800,
      referenceScale: 800,
      width: 1000,
    });
    expect(findSkyfieldGroups(null)).toBeUndefined();
  });

  it("locks sidereal rotation during playback and same-range pauses, and handles empty or missing aspect layers", () => {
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

    const container = document.createElement("div");

    container.innerHTML =
      '<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800">' +
      '<g data-skyfield-spin="" data-skyfield-lst="120"></g></g></svg>';

    expect(sampleAndApplyPlaybackFrame(null, motion)).toBe(false);
    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(false);

    setSkyfieldPlaybackRange(1000, 2000);
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup:
        '<g data-layer="aspects"><polyline points="0,0 1,1"></polyline></g>',
      bodies: [],
      timeMs: 1000,
    });
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "",
      bodies: [],
      timeMs: 2000,
    });

    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);
    expect(container.querySelector('[data-layer="aspects"]')).not.toBeNull();
    // Repeated call within same bracket skips redundant layer replacement
    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);

    // Switching to empty or non-aspect markup removes existing aspect layer cleanly
    motion.appliedAspectTimeMs = undefined;
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "",
      bodies: [],
      timeMs: 1000,
    });

    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);
    expect(container.querySelector('[data-layer="aspects"]')).toBeNull();

    motion.appliedAspectTimeMs = undefined;
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "<g></g>",
      bodies: [],
      timeMs: 1000,
    });

    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);
    expect(container.querySelector('[data-layer="aspects"]')).toBeNull();
  });
});
