import { PLEIADES_HIGHLIGHT_ATTRIBUTES } from "../../../../../use-skyfield-camera/use-skyfield-camera.constants";
import { projectSkyPoint } from "../../../../skyfield-projection.utilities";

import { isOnCanvas, toStarPoint } from "./skyfield-lines.utilities";
import {
  GLOW_MAGNITUDE_LIMIT,
  GLOW_RADIUS_FACTOR,
  GLOW_SPRITE_PIXELS,
  GLOW_SPRITES,
  PLEIADES,
  STARS_BY_COLOR,
} from "./skyfield-strokes.constants";

import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type {
  SkyfieldPen,
  SkyfieldScene,
  SkyfieldStyle,
} from "../../use-skyfield-paint.types";

// 🌎 Public Functions

/** The glows behind bright stars, then every star, one path per color. */
export function drawStars(
  pen: SkyfieldPen,
  { sky }: SkyfieldScene,
  style: SkyfieldStyle,
): void {
  const { context, frame } = pen;
  const { stars } = sky;
  const factor = style.starScale * (style.tuning ? 2.4 : 1) * frame.zoom;
  context.globalAlpha = 1;
  drawGlows(pen, stars, factor);

  for (const [color, group] of groupByColor(stars)) {
    const highlighted: SkyfieldSkyFieldsFragment["stars"] = [];

    context.globalAlpha = 1;
    context.fillStyle = color;
    context.beginPath();

    for (const star of group) {
      if (style.mapBoundary && PLEIADES.has(star.hipparcosNumber)) {
        highlighted.push(star);
      } else {
        traceStar(pen, star, factor);
      }
    }

    context.fill();
    drawPleiades(pen, highlighted, factor);
  }
}

/** A sky's stars grouped by their color, once. */
export function groupByColor(
  stars: SkyfieldSkyFieldsFragment["stars"],
): Map<string, SkyfieldSkyFieldsFragment["stars"]> {
  const cached = STARS_BY_COLOR.get(stars);

  if (cached !== undefined) {
    return cached;
  }

  const groups = new Map<string, SkyfieldSkyFieldsFragment["stars"]>();

  for (const star of stars) {
    const group = groups.get(star.color) ?? [];

    group.push(star);
    groups.set(star.color, group);
  }

  STARS_BY_COLOR.set(stars, groups);

  return groups;
}

// 🔏 Private Functions

/** The soft glows behind bright stars, from one cached image. */
function drawGlows(
  pen: SkyfieldPen,
  stars: SkyfieldSkyFieldsFragment["stars"],
  factor: number,
): void {
  GLOW_SPRITES.glow ??= renderGlow();

  const sprite = GLOW_SPRITES.glow;

  if (sprite === undefined) {
    return;
  }

  for (const star of stars) {
    if (star.magnitude >= GLOW_MAGNITUDE_LIMIT) {
      continue;
    }

    const point = projectSkyPoint(pen.frame, toStarPoint(star));
    const radius = starRadius(star.magnitude) * factor * GLOW_RADIUS_FACTOR;

    if (point && isOnCanvas(pen.frame.viewport, point, radius)) {
      pen.context.drawImage(
        sprite,
        point.x - radius,
        point.y - radius,
        2 * radius,
        2 * radius,
      );
    }
  }
}

/** The Pleiades, tinted see-through and outlined so overlapping ones read. */
function drawPleiades(
  pen: SkyfieldPen,
  stars: SkyfieldSkyFieldsFragment["stars"],
  factor: number,
): void {
  const { context } = pen;

  context.fillStyle = PLEIADES_HIGHLIGHT_ATTRIBUTES.fill;
  context.strokeStyle = PLEIADES_HIGHLIGHT_ATTRIBUTES.stroke;
  context.lineWidth = Number(PLEIADES_HIGHLIGHT_ATTRIBUTES["stroke-width"]);
  context.setLineDash([]);

  for (const star of stars) {
    context.beginPath();
    traceStar(pen, star, factor);
    context.globalAlpha = Number(PLEIADES_HIGHLIGHT_ATTRIBUTES["fill-opacity"]);
    context.fill();
    context.globalAlpha = 1;
    context.stroke();
  }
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

/** A star dot's radius from its magnitude. */
function starRadius(magnitude: number): number {
  return Math.max(0.55, 2.9 - 0.34 * magnitude);
}

/** Adds one star's dot to the path, when it falls on the canvas. */
function traceStar(
  pen: SkyfieldPen,
  star: SkyfieldSkyFieldsFragment["stars"][number],
  factor: number,
): void {
  const point = projectSkyPoint(pen.frame, toStarPoint(star));
  const radius = starRadius(star.magnitude) * factor;

  if (point && isOnCanvas(pen.frame.viewport, point, radius)) {
    pen.context.moveTo(point.x + radius, point.y);
    pen.context.arc(point.x, point.y, radius, 0, 2 * Math.PI);
  }
}
