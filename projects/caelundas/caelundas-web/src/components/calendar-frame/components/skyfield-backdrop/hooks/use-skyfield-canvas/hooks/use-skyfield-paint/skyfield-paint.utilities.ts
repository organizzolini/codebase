import { computeMarkScale } from "./hooks/use-skyfield-marks/skyfield-mark.utilities";
import {
  MAXIMUM_CANVAS_PIXELS,
  SKYFIELD_LAYERS,
  SKYFIELD_TUNING_FONT,
} from "./skyfield-paint.constants";

import type { SkyfieldFrame } from "../../skyfield-projection.types";
import type { SkyfieldPainting, SkyfieldPen } from "./use-skyfield-paint.types";

// 🌎 Public Functions

/** Draws the sky, on a transparent ground, in layer order. */
export function drawSkyfield(
  context: CanvasRenderingContext2D,
  { frame, scene, style }: Readonly<SkyfieldPainting>,
): void {
  const pen: SkyfieldPen = {
    context,
    frame,
    markScale: computeMarkScale(frame.zoom),
    // The tuning view shrinks the lines along with the sky.
    strokeScale: style.tuning && !style.mapBoundary ? frame.zoom : 1,
  };

  context.save();
  context.textBaseline = "alphabetic";

  for (const layer of SKYFIELD_LAYERS) {
    layer(pen, scene, style);
  }

  context.restore();
}

/** The tuning view's marks: the star rings, the window and the pole. */
export function drawSkyfieldTuning(
  context: CanvasRenderingContext2D,
  backdrop: SkyfieldFrame,
  tuning: SkyfieldFrame,
): void {
  context.save();
  context.strokeStyle = "#ffb877";
  context.fillStyle = "#ffffff";
  drawStarRings(context, tuning);
  drawWindow(context, backdrop, tuning);
  drawPole(context, backdrop, tuning);
  context.restore();
}

/** Sizes a canvas to the frame's window, clears it and draws the sky. */
export function paintSkyfieldCanvas(
  canvas: HTMLCanvasElement,
  painting: Readonly<SkyfieldPainting>,
): void {
  const context = canvas.getContext("2d");

  if (context === null) {
    return;
  }

  const { height, width } = painting.frame.viewport;
  const ratio = Math.min(
    globalThis.devicePixelRatio,
    Math.sqrt(MAXIMUM_CANVAS_PIXELS / (width * height)),
  );
  const pixelWidth = Math.floor(width * ratio);
  const pixelHeight = Math.floor(height * ratio);

  // Setting a size reallocates the backing store, so only a new one is set.
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  canvas.style.width = `${String(width)}px`;
  canvas.style.height = `${String(height)}px`;

  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  drawSkyfield(context, painting);
}

// 🔏 Private Functions

/** The pole's dot and the two names, scaled with the view. */
function drawPole(
  context: CanvasRenderingContext2D,
  backdrop: SkyfieldFrame,
  { pole, zoom }: SkyfieldFrame,
): void {
  const { height, width } = backdrop.viewport;

  context.globalAlpha = 1;
  context.fillStyle = "#ffb877";
  context.beginPath();
  context.arc(pole.x, pole.y, 26 * zoom, 0, 2 * Math.PI);
  context.fill();
  context.font = [`${String(64 * zoom)}px`, SKYFIELD_TUNING_FONT].join(" ");
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillText("pole", pole.x + 44 * zoom, pole.y + 22 * zoom);
  context.fillText(
    "screen",
    pole.x + (width + 40 - backdrop.pole.x) * zoom,
    pole.y + (height / 2 - backdrop.pole.y) * zoom,
  );
}

/** The dashed rings the stars lie between. */
function drawStarRings(
  context: CanvasRenderingContext2D,
  tuning: SkyfieldFrame,
): void {
  context.globalAlpha = 0.35;
  context.lineWidth = 1;
  context.setLineDash([4, 5]);

  const { inner, outer } = tuning.starRing ?? { inner: 0, outer: 0 };

  for (const radius of [outer, inner]) {
    context.beginPath();
    context.arc(tuning.pole.x, tuning.pole.y, radius, 0, 2 * Math.PI);
    context.stroke();
  }

  context.setLineDash([]);
}

/** Where the backdrop's window falls when zoomed out. */
function drawWindow(
  context: CanvasRenderingContext2D,
  backdrop: SkyfieldFrame,
  { pole, zoom }: SkyfieldFrame,
): void {
  const { height, width } = backdrop.viewport;
  const rectangle = [
    pole.x - backdrop.pole.x * zoom,
    pole.y - backdrop.pole.y * zoom,
    width * zoom,
    height * zoom,
  ] as const;

  context.globalAlpha = 0.06;
  context.fillRect(...rectangle);
  context.globalAlpha = 1;
  context.lineWidth = 1.5;
  context.strokeRect(...rectangle);
}
