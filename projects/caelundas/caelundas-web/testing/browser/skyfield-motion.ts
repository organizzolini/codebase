import { createBareSky } from "../calendar/calendar-api/calendar-sky";

import { createSkyfieldOptions } from "./skyfield-scene";

import type { SkyfieldMotionState } from "../../src/components/skyfield/hooks/use-skyfield-camera/use-skyfield-camera.types";
import type { SkyfieldOptions } from "../../src/components/skyfield/hooks/use-skyfield/use-skyfield.types";

/** A plotted Sun. */
export const SUN = {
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

/** A motion at rest over the dome or the backdrop. */
export function createMotionState(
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
