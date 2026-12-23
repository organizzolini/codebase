import { isOnCanvas } from "../use-skyfield-strokes/skyfield-lines.utilities";

import {
  ICON_IMAGES,
  ICON_LISTENERS,
  ICON_LOADS,
  ICON_PIXEL_STEP,
  SKYFIELD_HALO_COLOR,
  SKYFIELD_HALO_WIDTH,
  TINTED_ICONS,
} from "./skyfield-marks.constants";

import type {
  SkyfieldMark,
  SkyfieldMarkDisc,
  SkyfieldMarkIcon,
  SkyfieldMarkText,
  SkyfieldPen,
} from "../../use-skyfield-paint.types";

// 🌎 Public Functions

/** Upright marks grow with the zoom only past the bounds of their size. */
export function computeMarkScale(zoom: number): number {
  return zoom * Math.min(2.4, Math.max(0.45, 1 / zoom));
}

/** Draws one upright mark; an icon still loading is left out. */
export function drawSkyfieldMark(pen: SkyfieldPen, mark: SkyfieldMark): void {
  const { context, frame, markScale } = pen;

  // Farther than any mark reaches from its point.
  if (!isOnCanvas(frame.viewport, mark.point, 200 * markScale)) {
    return;
  }

  context.save();
  context.translate(mark.point.x, mark.point.y);
  context.scale(markScale, markScale);
  context.setLineDash([]);
  drawShapes(pen, mark);
  context.globalAlpha = mark.alpha;
  drawIcons(context, mark.icons);
  drawTexts(context, mark.texts);
  context.restore();
}

/** How many icons have arrived so far. */
export function readSkyfieldIconLoads(): number {
  return ICON_LOADS.count;
}

/** An icon filled with one color, or nothing while it is still loading. */
export function readTintedIcon(
  url: string,
  color: string,
  size: number,
): HTMLCanvasElement | undefined {
  const pixels = Math.ceil(size / ICON_PIXEL_STEP) * ICON_PIXEL_STEP;
  const key = `${url}|${color}|${String(pixels)}`;
  const cached = TINTED_ICONS.get(key);

  if (cached !== undefined) {
    return cached;
  }

  const image = ICON_IMAGES.get(url) ?? loadImage(url);

  if (!image.complete || image.naturalWidth === 0) {
    return undefined;
  }

  const tinted = tintImage(image, color, pixels);

  if (tinted !== undefined) {
    TINTED_ICONS.set(key, tinted);
  }

  return tinted;
}

/** Calls back whenever an icon finishes loading. */
export function subscribeSkyfieldIcons(listener: () => void): () => void {
  ICON_LISTENERS.add(listener);

  return () => {
    ICON_LISTENERS.delete(listener);
  };
}

// 🔏 Private Functions

/** A disc's fill, and its hairline kept one screen pixel wide. */
function drawDisc(pen: SkyfieldPen, disc: SkyfieldMarkDisc): void {
  const { context, markScale } = pen;

  context.beginPath();
  context.arc(disc.x, 0, disc.radius, 0, 2 * Math.PI);
  context.globalAlpha = disc.alpha;
  context.fillStyle = disc.color;
  context.fill();

  if (disc.stroke !== undefined) {
    context.strokeStyle = disc.stroke;
    context.lineWidth = 1 / markScale;
    context.stroke();
  }
}

/** The tinted icons, sharp at the context's scale. */
function drawIcons(
  context: CanvasRenderingContext2D,
  icons: readonly SkyfieldMarkIcon[],
): void {
  const { a } = context.getTransform();

  for (const { color, size, url, x, y } of icons) {
    const image = readTintedIcon(url, color, size * a);

    if (image !== undefined) {
      context.drawImage(image, x, y, size, size);
    }
  }
}

/** The disc and diamond behind a mark's words. */
function drawShapes(pen: SkyfieldPen, mark: SkyfieldMark): void {
  const { context } = pen;

  if (mark.disc !== undefined) {
    drawDisc(pen, mark.disc);
  }

  if (mark.diamond !== undefined) {
    context.beginPath();
    context.moveTo(0, -4);
    context.lineTo(4, 0);
    context.lineTo(0, 4);
    context.lineTo(-4, 0);
    context.closePath();
    context.globalAlpha = mark.alpha;
    context.fillStyle = mark.diamond;
    context.fill();
  }
}

/** The words, outlined first where they cross the sky. */
function drawTexts(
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

/** Starts loading an icon. */
function loadImage(url: string): HTMLImageElement {
  const image = new Image();

  image.addEventListener("load", notifyIconListeners);
  image.setAttribute("src", url);
  ICON_IMAGES.set(url, image);

  return image;
}

/** Tells every listener that an icon has arrived. */
function notifyIconListeners(): void {
  ICON_LOADS.count += 1;

  for (const listener of ICON_LISTENERS) {
    listener();
  }
}

/** Draws an image fitted and centered, then fills its shape with a color. */
function tintImage(
  image: HTMLImageElement,
  color: string,
  pixels: number,
): HTMLCanvasElement | undefined {
  const canvas = document.createElement("canvas");

  canvas.width = pixels;
  canvas.height = pixels;

  const context = canvas.getContext("2d");

  if (context === null) {
    return undefined;
  }

  // As an SVG `<image>` fits its box.
  const fit = pixels / Math.max(image.naturalWidth, image.naturalHeight);
  const width = image.naturalWidth * fit;
  const height = image.naturalHeight * fit;

  context.drawImage(
    image,
    (pixels - width) / 2,
    (pixels - height) / 2,
    width,
    height,
  );
  context.globalCompositeOperation = "source-in";
  context.fillStyle = color;
  context.fillRect(0, 0, pixels, pixels);

  return canvas;
}
