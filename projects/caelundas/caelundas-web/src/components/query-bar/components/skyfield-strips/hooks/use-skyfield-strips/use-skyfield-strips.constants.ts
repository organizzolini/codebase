// 🔐 Private Constants

// 🔑 Public Constants

/** Search placeholders for the camera and playback strips. */
export const SKYFIELD_STRIP_PLACEHOLDERS = {
  altitude: "Search altitude...",
  longitude: "Search longitude...",
  playback: "Search playback speeds...",
  zoom: "Search zoom...",
} as const;

/** Minimum vertical field of view (12× zoom). */
export const MINIMUM_FIELD_OF_VIEW_DEGREES = 7.5;

/** Maximum vertical field of view (0.2× zoom). */
export const MAXIMUM_FIELD_OF_VIEW_DEGREES = 450;

/** Multiplier applied per zoom button step. */
export const ZOOM_STEP_FACTOR = 0.88;

/** Center altitude offset added to altBottom. */
export const CENTER_ALTITUDE_OFFSET_DEGREES = 45;

/** Minimum altBottom value (-45° southern declination). */
export const MINIMUM_ALTITUDE_OFFSET_DEGREES = -90;

/** Maximum altBottom value (135° past Polaris). */
export const MAXIMUM_ALTITUDE_OFFSET_DEGREES = 90;

/** Altitude step fraction of current field of view. */
export const ALTITUDE_STEP_FRACTION = 0.08;

/** Longitude step fraction of current field of view. */
export const LONGITUDE_STEP_FRACTION = 0.1;

/** Preset altBottom placing Polaris at screen center. */
export const WHOLE_ECLIPTIC_ALTITUDE_OFFSET = 45;

/** Preset vertical field of view framing the full ecliptic. */
export const WHOLE_ECLIPTIC_FIELD_OF_VIEW = 225;
