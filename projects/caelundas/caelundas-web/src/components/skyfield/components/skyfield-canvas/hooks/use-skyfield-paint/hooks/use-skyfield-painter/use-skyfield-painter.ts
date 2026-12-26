import { useMemo } from "react";

import { SKYFIELD_HALO_COLOR } from "../../../../skyfield-canvas.constants";
import { useSkyfieldProjection } from "../../../use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import {
  GLOW_SPRITE_PIXELS,
  GLOW_SPRITES,
  MAXIMUM_CANVAS_PIXELS,
  SKYFIELD_HALO_WIDTH,
  SKYFIELD_TUNING_FONT,
} from "../../skyfield-paint.constants";
import { useSkyfieldIcons } from "../use-skyfield-icons/use-skyfield-icons";

import type {
  SkyfieldDots,
  SkyfieldGlows,
  SkyfieldMark,
  SkyfieldMarkText,
  SkyfieldPath,
  SkyfieldShape,
  SkyfieldStroke,
} from "../../../use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldTuning,
  Viewport,
} from "../../../use-skyfield-view/use-skyfield-view.types";
import type {
  PaintTools,
  UseSkyfieldPainterResult,
} from "./use-skyfield-painter.types";

// 🧩 Hook

/**
 * Gives the drawing of a sky's shapes onto a canvas.
 */
export function useSkyfieldPainter(): UseSkyfieldPainterResult {
  // 🪝 Hooks
  const { isOnCanvas } = useSkyfieldProjection();
  const { loadSkyfieldIcon, tintSkyfieldIcon } = useSkyfieldIcons();

  // 🏗 Setup

  // 💪 Handlers
  const paintSkyfieldCanvas = useMemo(
    () => createPainter({ isOnCanvas, loadSkyfieldIcon, tintSkyfieldIcon }),
    [isOnCanvas, loadSkyfieldIcon, tintSkyfieldIcon],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    paintSkyfieldCanvas,
  };
}

// 🔏 Private Functions

/** The painter over one set of tools. */
function createPainter(
  tools: Readonly<PaintTools>,
): UseSkyfieldPainterResult["paintSkyfieldCanvas"] {
  return (canvas, shapes, frame) => {
    paintCanvas({ canvas, frame, tools }, shapes);
  };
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
  { x, y }: ScreenPoint,
  { inner, outer }: SkyfieldTuning,
): void {
  context.globalAlpha = 0.35;
  context.lineWidth = 1;
  context.setLineDash([4, 5]);

  for (const radius of [outer, inner]) {
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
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

/** Sizes a canvas to the window and draws the shapes, then the tuning view's marks. */
function paintCanvas(
  {
    canvas,
    frame,
    tools,
  }: Readonly<{
    canvas: HTMLCanvasElement;
    frame: SkyfieldFrame;
    tools: Readonly<PaintTools>;
  }>,
  shapes: readonly SkyfieldShape[],
): void {
  const context = prepareCanvas(canvas, frame.viewport);

  if (context === null) {
    return;
  }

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
        paintMark(context, shape, { tools, viewport: frame.viewport });
        break;
      }
      case "path": {
        paintPath(context, shape);
        break;
      }
    }
  }

  if (frame.tuning) {
    paintTuning(context, frame, frame.tuning);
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
  {
    tools,
    viewport,
  }: Readonly<{ tools: Readonly<PaintTools>; viewport: Viewport }>,
): void {
  const { alpha, icons, point, scale } = mark;
  // Farther than any mark reaches from its point.
  if (!tools.isOnCanvas(viewport, point, 200 * scale)) {
    return;
  }

  context.save();
  context.translate(point.x, point.y);
  context.scale(scale, scale);
  context.setLineDash([]);
  context.globalAlpha = alpha;

  // Icons are tinted sharp at the context's scale.
  const { a } = context.getTransform();

  for (const { color, size, url, x, y } of icons) {
    const image = tools.loadSkyfieldIcon(url);
    const tinted = image && tools.tintSkyfieldIcon(image, color, size * a);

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

/** The tuning view's marks: the star rings, the window and the pole. */
function paintTuning(
  context: CanvasRenderingContext2D,
  frame: SkyfieldFrame,
  tuning: SkyfieldTuning,
): void {
  context.strokeStyle = "#ffb877";
  context.fillStyle = "#ffffff";
  drawStarRings(context, frame.pole, tuning);
  drawWindow(context, tuning.backdrop, frame);
  drawPole(context, tuning.backdrop, frame);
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
