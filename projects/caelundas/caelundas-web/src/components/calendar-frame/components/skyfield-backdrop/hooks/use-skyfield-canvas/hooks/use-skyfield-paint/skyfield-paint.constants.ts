import {
  drawAspects,
  drawBodies,
  drawEclipses,
} from "./hooks/use-skyfield-bodies/skyfield-bodies.utilities";
import {
  drawSignLabels,
  drawWheelLabels,
} from "./hooks/use-skyfield-marks/skyfield-labels.utilities";
import {
  drawSignBoundaries,
  drawSkyGround,
  drawSkyLines,
  drawWheelLines,
} from "./hooks/use-skyfield-strokes/skyfield-lines.utilities";
import { drawStars } from "./hooks/use-skyfield-strokes/skyfield-stars.utilities";

import type { SkyfieldLayer } from "./use-skyfield-paint.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Most pixels a canvas's backing store may hold, Safari's limit. */
export const MAXIMUM_CANVAS_PIXELS = 16_777_216;

/** Font stack of the tuning view's words. */
export const SKYFIELD_TUNING_FONT = "IBM Plex Mono, ui-monospace, monospace";

/** The sky's layers, bottom first. */
export const SKYFIELD_LAYERS: readonly SkyfieldLayer[] = [
  drawSkyGround,
  drawSignBoundaries,
  drawSignLabels,
  drawWheelLines,
  drawWheelLabels,
  drawSkyLines,
  drawStars,
  drawAspects,
  drawEclipses,
  drawBodies,
];
