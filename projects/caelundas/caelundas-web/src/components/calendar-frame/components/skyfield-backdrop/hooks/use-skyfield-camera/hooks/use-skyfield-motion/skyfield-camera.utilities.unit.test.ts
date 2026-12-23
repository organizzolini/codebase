import { afterEach, describe, expect, it } from "vitest";

import { createBareSky } from "../../../../../../../../../testing/calendar/calendar-api/calendar-sky";
import {
  clearSkyfieldPlaybackKeyframes,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  storeSkyfieldPlaybackKeyframe,
} from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  getSkyfieldDrawing,
  publishSkyfieldCameraPose,
  publishSkyfieldDrawing,
} from "../../../use-skyfield-overrides/skyfield-store.utilities";

import {
  readBodyTargets,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  shouldLockSidereal,
  toSkyfieldStyle,
} from "./skyfield-camera.utilities";
import { renderMotionFrame } from "./skyfield-motion.utilities";

import type { SkyfieldInput } from "../../../../../../../../graphql/generated/operations";
import type {
  SkyfieldDrawn,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";

const SUN = {
  color: "#ffd166",
  declinationDegrees: 10,
  eclipticLongitudeDegrees: 0,
  glyph: "",
  name: "Sun",
  radius: 7,
  rightAscensionHours: 2,
  signDegrees: 0,
  signName: "Aries",
  slug: "sun",
};

function createMotionState(input?: SkyfieldInput): SkyfieldMotionState {
  const camera = {
    active: true,
    altitudeDegrees: 90,
    longitudeDegrees: -74,
    zoom: 0.4,
  };

  return {
    almanac: undefined,
    bodyDetails: new Map([["sun", SUN]]),
    camera,
    currentBodies: new Map([["sun", [2, 10]]]),
    currentSidereal: 120,
    focus: undefined,
    focusZoom: undefined,
    followPose: undefined,
    frameId: 0,
    initialized: true,
    lockedRangeStartMs: 1000,
    released: false,
    sky: input && { bodies: [SUN], input, sky: createBareSky(30) },
    style: input && toSkyfieldStyle(input),
    symbols: "emojis",
    targetBodies: new Map(),
    targetCamera: camera,
    targetSidereal: 120,
    viewport: { height: 600, width: 800 },
  };
}

/** What a frame of the motion publishes for the canvas. */
function draw(motion: SkyfieldMotionState): SkyfieldDrawn | undefined {
  renderMotionFrame(motion);

  return getSkyfieldDrawing();
}

describe("skyfield-camera.utilities", () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    clearSkyfieldPlaybackKeyframes();
    publishSkyfieldDrawing();
    publishSkyfieldCameraPose();
  });

  it("draws nothing without a sky and a window", () => {
    expect(draw(createMotionState())).toBeUndefined();
    expect(
      draw({
        ...createMotionState({ height: 600, width: 800 }),
        viewport: undefined,
      }),
    ).toBeUndefined();
  });

  it("draws the backdrop drifting over its gradient, without bodies", () => {
    const drawing = draw(
      createMotionState({
        backgroundBottomColor: "#222222",
        backgroundTopColor: "#111111",
        height: 600,
        width: 800,
      }),
    );

    expect(drawing).toMatchObject({
      background: "linear-gradient(#111111, #222222)",
      drift: true,
      frame: { rotationDegrees: -30 },
      scene: { bodies: [] },
      tuned: undefined,
    });
  });

  it("holds the backdrop still when asked, and squares the tuning ground", () => {
    const drawing = draw(
      createMotionState({ debug: true, height: 600, still: true, width: 800 }),
    );

    expect(drawing?.drift).toBe(false);
    expect(drawing?.background).toContain("center / 600px 600px no-repeat");
    expect(drawing?.frame.zoom).toBeLessThan(1);
    expect(drawing?.tuned?.zoom).toBe(1);
  });

  it("draws the dome with its bodies, the camera and the eased turn", () => {
    const drawing = draw(
      createMotionState({
        debug: true,
        fullDome: true,
        height: 600,
        width: 800,
      }),
    );

    expect(drawing).toMatchObject({
      drift: false,
      frame: { rotationDegrees: -120, zoom: 0.4 },
      scene: {
        bodies: [{ name: "Sun", point: [2, 10], slug: "sun" }],
      },
      style: { mapBoundary: true, tuning: false },
    });
    expect(drawing?.tuned).toBeUndefined();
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

  it("samples playback only over the dome's sky and a bracket", () => {
    const dome = createMotionState({ fullDome: true, height: 600, width: 800 });
    const backdrop = createMotionState({ height: 600, width: 800 });

    expect(sampleAndApplyPlaybackFrame(dome)).toBe(false);

    setSkyfieldPlaybackRange(1000, 2000);
    storeSkyfieldPlaybackKeyframe({ bodies: [SUN], timeMs: 1000 });
    storeSkyfieldPlaybackKeyframe({ bodies: [SUN], timeMs: 2000 });

    expect(sampleAndApplyPlaybackFrame(backdrop)).toBe(false);
    expect(sampleAndApplyPlaybackFrame(dome)).toBe(true);
    expect(dome.currentBodies.get("sun")).toStrictEqual([2, 10]);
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
