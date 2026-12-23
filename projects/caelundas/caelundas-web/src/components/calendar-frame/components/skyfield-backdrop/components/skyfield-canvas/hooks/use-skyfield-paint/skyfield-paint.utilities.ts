import { RADIANS_PER_DEGREE } from "../../../../hooks/use-skyfield-camera/use-skyfield-camera.constants";
import { SKYFIELD_HALO_COLOR } from "../../skyfield-canvas.constants";
import { isOnCanvas } from "../use-skyfield-view/skyfield-projection.utilities";

import { loadSkyfieldIcon, tintSkyfieldIcon } from "./skyfield-icon.utilities";
import {
  DRIFT_SPAN_DEGREES,
  GLOW_SPRITE_PIXELS,
  GLOW_SPRITES,
  MAXIMUM_CANVAS_PIXELS,
  SKYFIELD_HALO_WIDTH,
  SKYFIELD_TUNING_FONT,
} from "./skyfield-paint.constants";

import type {
  SkyfieldDots,
  SkyfieldGlows,
  SkyfieldMark,
  SkyfieldMarkText,
  SkyfieldPath,
  SkyfieldShape,
  SkyfieldStroke,
} from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  Viewport,
} from "../use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldDriftSpan,
  SkyfieldPlacement,
  SkyfieldTurn,
} from "./use-skyfield-paint.types";

// 🌎 Public Functions

/**
 * The widest turn whose window and margin still fit the canvas cap at the
 * screen's full ratio, within limits.
 */
export function computeDriftSpan(
  { height, width }: Viewport,
  reach: number,
): SkyfieldDriftSpan {
  const pixels = MAXIMUM_CANVAS_PIXELS / globalThis.devicePixelRatio ** 2;
  const fitting = Math.floor(
    (Math.sqrt((width - height) ** 2 + 4 * pixels) - width - height) / 4,
  );
  // Painted mid-turn, the farthest corner moves this chord either way.
  const least = Math.ceil(
    2 * reach * Math.sin((DRIFT_SPAN_DEGREES.minimum * RADIANS_PER_DEGREE) / 4),
  );
  const most = Math.ceil(
    2 * reach * Math.sin((DRIFT_SPAN_DEGREES.maximum * RADIANS_PER_DEGREE) / 4),
  );
  const margin = Math.min(most, Math.max(least, fitting));

  return {
    degrees: (4 * Math.asin(margin / (2 * reach))) / RADIANS_PER_DEGREE,
    margin,
  };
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

/** Sizes a canvas and draws the shapes, turned if asked, over nothing. */
export function paintSkyfieldCanvas(
  canvas: HTMLCanvasElement,
  shapes: readonly SkyfieldShape[],
  placement: SkyfieldPlacement,
): void {
  const context = prepareCanvas(canvas, placement);

  if (context === null) {
    return;
  }

  beginShapes(context, placement.turn);

  for (const shape of shapes) {
    switch (shape.kind) {
      case "dots": {
        paintDots(context, shape);
        break;
      }
      case "glows": {
        paintGlows(context, shape);
        break;
      }
      case "mark": {
        paintMark(context, shape, placement);
        break;
      }
      case "path": {
        paintPath(context, shape);
        break;
      }
    }
  }

  context.restore();
}

/** Sizes a canvas to the window and draws the tuning view's marks on it. */
export function paintSkyfieldTuning(
  canvas: HTMLCanvasElement,
  backdrop: SkyfieldFrame,
  tuning: SkyfieldFrame,
): void {
  const context = prepareCanvas(canvas, backdrop.viewport);

  if (context !== null) {
    drawSkyfieldTuning(context, backdrop, tuning);
  }
}

// 🔏 Private Functions

/** Saves the context and sets it up for the shapes, turned if asked. */
function beginShapes(
  context: CanvasRenderingContext2D,
  turn: SkyfieldTurn | undefined,
): void {
  context.save();
  context.textBaseline = "alphabetic";

  if (turn !== undefined) {
    context.translate(turn.to.x, turn.to.y);
    context.rotate(turn.degrees * RADIANS_PER_DEGREE);
    context.translate(-turn.from.x, -turn.from.y);
  }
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

/** Fills the path with its glow or its color. */
function fillPath(
  context: CanvasRenderingContext2D,
  { arcs, fill, glow }: SkyfieldPath,
): void {
  if (glow !== undefined) {
    const reach = arcs?.[0]?.radius ?? 0;
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, reach);

    gradient.addColorStop(0.5, `${glow}f2`);
    gradient.addColorStop(1, `${glow}00`);
    context.globalAlpha = 1;
    context.fillStyle = gradient;
    context.fill();
  }

  if (fill !== undefined) {
    context.globalAlpha = fill.alpha;
    context.fillStyle = fill.color;
    context.fill();
  }
}

/** One color's dots, filled as one path. */
function paintDots(
  context: CanvasRenderingContext2D,
  { circles, color }: SkyfieldDots,
): void {
  context.globalAlpha = 1;
  context.fillStyle = color;
  context.beginPath();

  for (let index = 0; index < circles.length; index += 3) {
    const x = Number(circles[index]);
    const y = Number(circles[index + 1]);
    const radius = Number(circles[index + 2]);

    context.moveTo(x + radius, y);
    context.arc(x, y, radius, 0, 2 * Math.PI);
  }

  context.fill();
}

/** The glow image, drawn over each circle. */
function paintGlows(
  context: CanvasRenderingContext2D,
  { circles }: SkyfieldGlows,
): void {
  const sprite = (GLOW_SPRITES.glow ??= renderGlow());

  context.globalAlpha = 1;

  for (let index = 0; sprite && index < circles.length; index += 3) {
    const radius = Number(circles[index + 2]);
    const x = Number(circles[index]) - radius;
    const y = Number(circles[index + 1]) - radius;

    context.drawImage(sprite, x, y, 2 * radius, 2 * radius);
  }
}

/** One upright mark; an icon still loading is left out. */
function paintMark(
  context: CanvasRenderingContext2D,
  mark: SkyfieldMark,
  { turn, ...viewport }: SkyfieldPlacement,
): void {
  const { alpha, icons, point, scale } = mark;
  // Farther than any mark reaches from its point.
  if (!isOnCanvas(viewport, turnPoint(turn, point), 200 * scale)) {
    return;
  }

  context.save();
  context.translate(point.x, point.y);
  context.scale(scale, scale);
  context.setLineDash([]);
  context.globalAlpha = alpha;

  // Icons are tinted sharp at the context's scale, however it is turned.
  const { a, b } = context.getTransform();

  for (const { color, size, url, x, y } of icons) {
    const image = loadSkyfieldIcon(url);
    const tinted =
      image && tintSkyfieldIcon(image, color, size * Math.hypot(a, b));

    if (tinted) {
      context.drawImage(tinted, x, y, size, size);
    }
  }

  paintTexts(context, mark.texts);
  context.restore();
}

/** One path, filled and then stroked, about its origin if it has one. */
function paintPath(
  context: CanvasRenderingContext2D,
  path: SkyfieldPath,
): void {
  const { origin, scale = 1, stroke } = path;

  // Every other path sets all the state it draws with, so only a moved one saves.
  if (origin !== undefined) {
    context.save();
    context.translate(origin.x, origin.y);
    context.scale(scale, scale);
  }

  context.beginPath();
  traceArcs(context, path);
  traceRuns(context, path);
  fillPath(context, path);

  if (stroke !== undefined) {
    strokePath(context, stroke, scale);
  }

  if (origin !== undefined) {
    context.restore();
  }
}

/** A mark's words, outlined first where they cross the sky. */
function paintTexts(
  context: CanvasRenderingContext2D,
  texts: readonly SkyfieldMarkText[],
): void {
  context.lineJoin = "round";
  context.lineWidth = SKYFIELD_HALO_WIDTH;
  context.strokeStyle = SKYFIELD_HALO_COLOR;

  for (const text of texts) {
    context.font = text.font;
    context.textAlign = text.align;
    context.letterSpacing = text.letterSpacing ?? "0px";

    if (text.halo) {
      context.strokeText(text.text, text.x, text.y);
    }

    context.fillStyle = text.color;
    context.fillText(text.text, text.x, text.y);
  }
}

/** Sizes the backing store to the window and clears it, ready to draw. */
function prepareCanvas(
  canvas: HTMLCanvasElement,
  { height, width }: Viewport,
): CanvasRenderingContext2D | null {
  const context = canvas.getContext("2d");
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
  context?.setTransform(ratio, 0, 0, ratio, 0, 0);
  context?.clearRect(0, 0, width, height);

  return context;
}

/** Draws the glow once: a pale blue fading out from the middle. */
function renderGlow(): HTMLCanvasElement | undefined {
  const canvas = document.createElement("canvas");

  canvas.width = GLOW_SPRITE_PIXELS;
  canvas.height = GLOW_SPRITE_PIXELS;

  const context = canvas.getContext("2d");

  if (context === null) {
    return undefined;
  }

  const middle = GLOW_SPRITE_PIXELS / 2;
  const gradient = context.createRadialGradient(
    middle,
    middle,
    0,
    middle,
    middle,
    middle,
  );

  // #cfd9ff at 42%, then clear.
  gradient.addColorStop(0, "#cfd9ff6b");
  gradient.addColorStop(1, "#cfd9ff00");
  context.fillStyle = gradient;
  context.fillRect(0, 0, GLOW_SPRITE_PIXELS, GLOW_SPRITE_PIXELS);

  return canvas;
}

/** Strokes the path; its widths and dashes stay screen pixels if asked. */
function strokePath(
  context: CanvasRenderingContext2D,
  stroke: SkyfieldStroke,
  scale: number,
): void {
  const unit = stroke.screen ? 1 / scale : 1;
  // Every dash is one mark and one gap.
  const [on, off = 0] = stroke.dash ?? [];

  context.globalAlpha = stroke.alpha;
  context.strokeStyle = stroke.color;
  context.lineWidth = stroke.width * unit;
  context.lineCap = stroke.cap ?? "butt";
  context.lineJoin = stroke.join ?? "miter";
  context.setLineDash(on === undefined ? [] : [on * unit, off * unit]);
  context.stroke();
}

/** Adds a path's circles and ellipses. */
function traceArcs(
  context: CanvasRenderingContext2D,
  { arcs = [] }: SkyfieldPath,
): void {
  for (const arc of arcs) {
    const { counter, end = 2 * Math.PI, radius, start = 0, x, y } = arc;

    if (arc.moved) {
      context.moveTo(x + radius, y);
    }

    if (arc.radiusX === undefined) {
      context.arc(x, y, radius, start, end, counter);
    } else {
      context.ellipse(x, y, arc.radiusX, radius, 0, start, end, counter);
    }
  }
}

/** Adds a path's polylines, closed if asked. */
function traceRuns(
  context: CanvasRenderingContext2D,
  { closed, runs = [] }: SkyfieldPath,
): void {
  for (const run of runs) {
    for (const [index, { x, y }] of run.entries()) {
      if (index === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }
  }

  if (closed) {
    context.closePath();
  }
}

/** Where a turn puts a point of the shapes on the canvas. */
function turnPoint(
  turn: SkyfieldTurn | undefined,
  point: ScreenPoint,
): ScreenPoint {
  if (turn === undefined) {
    return point;
  }

  const { degrees, from, to } = turn;
  const { x, y } = point;
  const cosine = Math.cos(degrees * RADIANS_PER_DEGREE);
  const sine = Math.sin(degrees * RADIANS_PER_DEGREE);

  return {
    x: to.x + (x - from.x) * cosine - (y - from.y) * sine,
    y: to.y + (x - from.x) * sine + (y - from.y) * cosine,
  };
}
