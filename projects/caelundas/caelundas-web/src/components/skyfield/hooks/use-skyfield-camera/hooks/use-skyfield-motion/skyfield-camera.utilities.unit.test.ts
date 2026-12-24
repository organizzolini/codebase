import { afterEach, describe, expect, it } from "vitest";

import { createSkyfieldOptions } from "../../../../../../../testing/browser/skyfield-scene";
import { setReducedMotion } from "../../../../../../../testing/browser/viewport";
import { createBareSky } from "../../../../../../../testing/calendar/calendar-api/calendar-sky";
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
  driftSidereal,
  readBodyTargets,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  shouldLockSidereal,
} from "./skyfield-camera.utilities";
import { renderMotionFrame } from "./skyfield-motion.utilities";

import type { SkyfieldOptions } from "../../../use-skyfield/use-skyfield.types";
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

function createMotionState(
  overrides?: Partial<SkyfieldOptions>,
): SkyfieldMotionState {
  const options = createSkyfieldOptions(overrides);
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
    // A backdrop plots none, as arriving clears them.
    currentBodies: new Map(options.interactive ? [["sun", [2, 10]]] : []),
    currentSidereal: 120,
    focus: undefined,
    focusZoom: undefined,
    followPose: undefined,
    frameId: 0,
    initialized: true,
    lockedRangeStartMs: 1000,
    options,
    released: false,
    sky: overrides && {
      bodies: [SUN],
      interactive: options.interactive,
      sky: createBareSky(30),
    },
    symbols: "emojis",
    targetBodies: new Map(),
    targetCamera: camera,
    targetSidereal: 120,
    transition: undefined,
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
      draw({ ...createMotionState({}), viewport: undefined }),
    ).toBeUndefined();
  });

  it("draws the backdrop where it has turned to, over its gradient, without bodies", () => {
    const drawing = draw(
      createMotionState({
        backgroundBottomColor: "#222222",
        backgroundTopColor: "#111111",
      }),
    );

    expect(drawing).toMatchObject({
      background: "linear-gradient(#111111, #222222)",
      frame: { rotationDegrees: -120 },
      scene: { bodies: [] },
    });
    expect(drawing?.frame.tuning).toBeUndefined();
  });

  it("shrinks the tuning view about the window it marks, and squares its ground", () => {
    const drawing = draw(createMotionState({ debug: true }));

    expect(drawing?.background).toContain("center / 600px 600px no-repeat");
    expect(drawing?.frame.zoom).toBeLessThan(1);
    expect(drawing?.frame.tuning?.backdrop.zoom).toBe(1);
  });

  it("draws the dome with its bodies, the camera and the eased turn", () => {
    const drawing = draw(createMotionState({ interactive: true }));

    expect(drawing).toMatchObject({
      frame: { rotationDegrees: -120, zoom: 0.4 },
      scene: {
        bodies: [{ name: "Sun", point: [2, 10], slug: "sun" }],
      },
    });
  });

  it("holds the drawing while the sky is not yet the layout's own", () => {
    const backdrop = createMotionState({});
    const drawing = draw(backdrop);

    expect(
      draw({
        ...backdrop,
        options: createSkyfieldOptions({ interactive: true }),
      }),
    ).toBe(drawing);
  });

  describe(driftSidereal, () => {
    it("turns the middle of the window at the link's speed", () => {
      const motion = createMotionState({ pixelsPerSecond: 3 });
      const { pole } = draw(motion)?.frame ?? { pole: { y: Number.NaN } };

      expect(driftSidereal(motion, 2)).toBe(false);
      expect(motion.currentSidereal).toBeCloseTo(
        120 + ((2 * 3) / (300 - pole.y)) * (180 / Math.PI),
        9,
      );
    });

    it.each([
      ["without a sky", undefined],
      [
        "about a pole below the window's middle",
        { bottomAltitudeDegrees: 45, latitudeDegrees: 40 },
      ],
    ])("stays still %s", (_case, options) => {
      const motion = createMotionState(options);

      expect(driftSidereal(motion, 1)).toBe(true);
      expect(motion.currentSidereal).toBe(120);
    });

    it("stays still on a sky the Skyfield layout left behind", () => {
      const motion = createMotionState({ interactive: true });

      motion.options = createSkyfieldOptions();

      expect(driftSidereal(motion, 1)).toBe(true);
    });

    it("stays still under reduced motion", () => {
      setReducedMotion(true);

      expect(driftSidereal(createMotionState({}), 1)).toBe(true);
    });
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
    const dome = createMotionState({ interactive: true });
    const backdrop = createMotionState({});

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
