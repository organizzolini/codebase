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
    markScale: frame.zoom * Math.min(2.4, Math.max(0.45, 1 / frame.zoom)),
    // The tuning view shrinks the lines along with the sky.
    strokeScale: style.tuning && !style.mapBoundary ? frame.zoom : 1,
  };

  context.save();
  context.textBaseline = "alphabetic";

  if (style.tuning) {
    clipToStarRings(pen, measureStarRings(frame));
  }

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
    canvas.style.width = `${String(width)}px`;
    canvas.style.height = `${String(height)}px`;
  }

  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  drawSkyfield(context, painting);
}

// 🔏 Private Functions

/** Clips the tuning view's sky to the rings its stars lie between. */
function clipToStarRings(
  { context, frame }: SkyfieldPen,
  [outer, inner]: readonly [number, number],
): void {
  const { x, y } = frame.pole;

  context.beginPath();
  context.arc(x, y, outer, 0, 2 * Math.PI);
  context.arc(x, y, inner, 0, 2 * Math.PI, true);
  context.clip();
}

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

  for (const radius of measureStarRings(tuning)) {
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

/**
 * The tuning view's outer and inner star ring radii: the ring passes the
 * window's farthest corner by 24 pixels, inside a margin of 30.
 */
function measureStarRings({
  viewport,
  zoom,
}: SkyfieldFrame): [outer: number, inner: number] {
  const { height, width } = viewport;
  const outer = Math.min(width, height) / (2 * zoom) - 30;
  // The pole's depth below the window's top follows from the farthest corner.
  const poleY = height - Math.sqrt((outer - 24) ** 2 - (width / 2) ** 2);

  return [outer * zoom, Math.max(0, -poleY - 24) * zoom];
}
