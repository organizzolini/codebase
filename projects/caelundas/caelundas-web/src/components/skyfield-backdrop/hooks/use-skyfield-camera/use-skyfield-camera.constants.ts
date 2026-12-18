// 🔐 Private Constants

// 🔑 Public Constants

/** Exponential damping rate for smooth camera transitions. */
export const CAMERA_DAMPING_RATE = 12;

/** Radians per degree. */
export const RADIANS_PER_DEGREE = Math.PI / 180;

/** Offset added to altBottom so default 0° centers at 45° declination. */
export const DEFAULT_CENTER_ALTITUDE_OFFSET = 45;

/** Minimum zoom level fitting the entire ecliptic and sky dome. */
export const MINIMUM_ZOOM = 0.2;

/** Maximum zoom level. */
export const MAXIMUM_ZOOM = 12;

/** Threshold below which the camera animation snaps and stops. */
export const SETTLE_EPSILON = 0.002;
