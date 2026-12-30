import {
  DEFAULT_OPTIONS,
  WIDEST_FIELDS_OF_VIEW,
} from "../use-skyfield/skyfield.constants";

import type { SkyfieldProjectionFamily } from "../use-skyfield/skyfield.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Exponential damping rate for smooth camera transitions. */
export const CAMERA_DAMPING_RATE = 12;

/** Exponential damping rate for planetary and sidereal transitions. */
export const BODY_MOTION_DAMPING_RATE = 8;

/** Pixel threshold below which animated body coordinates snap. */
export const BODY_SETTLE_PIXELS = 0.25;

/** How far the backdrop drifts between two paints, too little to see. */
export const DRIFT_STEP_PIXELS = 0.2;

/** How long a glide into or out of the Skyfield layout takes. */
export const TRANSITION_MILLISECONDS = 1400;

/** Each family's minimum zoom level, at its widest field of view. */
export const MINIMUM_ZOOMS: Readonly<Record<SkyfieldProjectionFamily, number>> =
  {
    cylindrical:
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
      WIDEST_FIELDS_OF_VIEW.cylindrical,
    ellipse:
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
      WIDEST_FIELDS_OF_VIEW.ellipse,
    polar:
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees / WIDEST_FIELDS_OF_VIEW.polar,
  };

/** Maximum zoom level. */
export const MAXIMUM_ZOOM = 12;

/** Threshold below which the camera animation snaps and stops. */
export const SETTLE_EPSILON = 0.002;
