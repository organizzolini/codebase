import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
} from "../../../../hooks/use-skyfield/skyfield.constants";

import type { SkyfieldExplorerState } from "./use-skyfield-explorer.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Minimum milliseconds between link updates during drag or scroll. */
export const EXPLORER_COMMIT_MILLISECONDS = 150;

/** Pixel half-band around Polaris where horizontal rotation smoothly reverses sign. */
export const POLE_FLIP_BLEND_PIXELS = 24;

/** The one gesture in progress, shared by the sky and its sliders. */
export const SKYFIELD_GESTURE: { current: SkyfieldExplorerState } = {
  current: {
    commitTimer: undefined,
    dismissing: false,
    dragOrigin: null,
    focus: undefined,
    panned: false,
    pending: {
      bottomAltitudeDegrees: DEFAULT_OPTIONS.bottomAltitudeDegrees,
      longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
      verticalFieldOfViewDegrees: DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
    },
  },
};

/** Exponential sensitivity of wheel/pinch zoom per pixel of wheel delta. */
export const WHEEL_ZOOM_SENSITIVITY = 0.0025;
