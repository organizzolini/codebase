import { projectSkyPoint } from "../../../../skyfield-projection.utilities";

import { SCRATCH_POINT } from "./skyfield-strokes.constants";

import type {
  ScreenPoint,
  SkyPoint,
  Viewport,
} from "../../../../skyfield-projection.types";
import type {
  SkyfieldPen,
  SkyfieldScene,
  SkyfieldStroke,
  SkyfieldStyle,
} from "../../use-skyfield-paint.types";

// 🌎 Public Functions

/** Sets the context to stroke one kind of line. */
export function applyStroke(pen: SkyfieldPen, stroke: SkyfieldStroke): void {
  const { context, strokeScale } = pen;

  context.globalAlpha = stroke.alpha;
  context.strokeStyle = stroke.color;
  context.lineWidth = stroke.width * strokeScale;
  context.lineCap = stroke.cap ?? "butt";
  context.lineJoin = stroke.join ?? "miter";
  context.setLineDash((stroke.dash ?? []).map((dash) => dash * strokeScale));
}

/** The ticks or pie meridians between the requested signs. */
export function drawSignBoundaries(
  pen: SkyfieldPen,
  scene: SkyfieldScene,
  style: SkyfieldStyle,
): void {
  const opacity = style.signPie
    ? Math.max(style.eclipticOpacity * 1.8, 0.28)
    : Math.max(style.eclipticOpacity * 3, 0.6);

  applyStroke(pen, {
    alpha: Math.min(1, opacity),
    cap: "round",
    color: style.eclipticColor,
    dash: style.signPie ? [4, 6] : undefined,
    width: style.signPie
      ? Math.max(style.eclipticWidth, 1)
      : Math.max(style.eclipticWidth * 1.4, 1.4),
  });

  for (const { points } of scene.sky.signBoundaries) {
    strokeSkyCurve(pen, points);
  }
}

/** The boundary circle, the ecliptic and the shared constellation borders. */
export function drawSkyGround(
  pen: SkyfieldPen,
  scene: SkyfieldScene,
  style: SkyfieldStyle,
): void {
  const ecliptic = {
    alpha: style.eclipticOpacity,
    cap: "round",
    color: style.eclipticColor,
    dash: [6, 4],
    width: style.eclipticWidth,
  } as const;

  if (style.mapBoundary) {
    applyStroke(pen, {
      ...ecliptic,
      alpha: Math.max(style.eclipticOpacity, 0.25),
    });
    strokeMapBoundary(pen);
  }

  if (style.ecliptic) {
    applyStroke(pen, ecliptic);
    strokeSkyCurve(pen, scene.sky.ecliptic);
  }

  if (style.boundaries) {
    drawBorders(pen, scene, style);
  }
}

/** The constellation figures, the hovered one brighter. */
export function drawSkyLines(
  pen: SkyfieldPen,
  scene: SkyfieldScene,
  style: SkyfieldStyle,
): void {
  if (!style.lines) {
    return;
  }

  const plain = {
    alpha: style.lineOpacity,
    cap: "round",
    color: style.lineColor,
    join: "round",
    width: style.lineWidth,
  } as const;
  const hovered = /^constellation:(.+)$/u.exec(scene.highlight ?? "")?.[1];

  const { constellationSegments: segments } = scene.sky;

  applyStroke(pen, plain);
  strokeFigures(
    pen,
    segments.filter(({ designation }) => designation !== hovered),
  );
  applyStroke(pen, { ...plain, alpha: 0.95, width: 2.2 });
  strokeFigures(
    pen,
    segments.filter(({ designation }) => designation === hovered),
  );
}

/** The decan and half-sign ticks and the wheel's arc, spokes and hexadecans. */
export function drawWheelLines(pen: SkyfieldPen, scene: SkyfieldScene): void {
  const { activeSeasonArc, hexadecans, signSubdivisions, wheelDivisions } =
    scene.sky;

  applyStroke(pen, {
    alpha: 0.22,
    color: "#ffffff",
    dash: [2, 2],
    width: 0.7,
  });

  for (const points of signSubdivisions) {
    strokeSkyCurve(pen, points);
  }

  if (activeSeasonArc) {
    applyStroke(pen, {
      alpha: 0.45,
      color: activeSeasonArc.color,
      width: 4,
    });
    strokeSkyCurve(pen, activeSeasonArc.points);
  }

  for (const { color, kind, points } of wheelDivisions) {
    const quarter = kind === "quarter";

    applyStroke(pen, {
      alpha: quarter ? 0.46 : 0.32,
      color,
      dash: quarter ? undefined : [4, 4],
      width: quarter ? 1.3 : 0.95,
    });
    strokeSkyCurve(pen, points);
  }

  applyStroke(pen, {
    alpha: 0.28,
    color: "#fde68a",
    dash: [2, 3],
    width: 0.8,
  });

  for (const points of hexadecans) {
    strokeSkyCurve(pen, points);
  }
}

/** Whether anything within a reach of a place falls on the canvas. */
export function isOnCanvas(
  { height, width }: Viewport,
  { x, y }: ScreenPoint,
  reach: number,
): boolean {
  return (
    x >= -reach && y >= -reach && x <= width + reach && y <= height + reach
  );
}

/** Strokes a curve, split where it leaves the sky; lone points are not drawn. */
export function strokeSkyCurve(
  pen: SkyfieldPen,
  points: readonly (readonly number[])[],
): void {
  pen.context.beginPath();

  if (traceSkyCurve(pen, points)) {
    pen.context.stroke();
  }
}

/**
 * An `[hours, degrees]` pair as a point of the sky, in a tuple reused until
 * the next call.
 */
export function toSkyPoint(pair: readonly number[]): SkyPoint {
  SCRATCH_POINT[0] = pair[0] ?? 0;
  SCRATCH_POINT[1] = pair[1] ?? 0;

  return SCRATCH_POINT;
}

// 🔏 Private Functions

/** The borders beside a selected constellation, each stroked once. */
function drawBorders(
  pen: SkyfieldPen,
  scene: SkyfieldScene,
  style: SkyfieldStyle,
): void {
  const selected = new Set(scene.sky.selectedConstellations);

  applyStroke(pen, {
    alpha: style.boundaryOpacity,
    cap: "round",
    color: style.boundaryColor,
    dash: [2, 4],
    join: "round",
    width: style.boundaryWidth,
  });

  for (const border of scene.sky.constellationBoundaries ?? []) {
    if (
      selected.has(border.firstConstellationId) ||
      selected.has(border.secondConstellationId)
    ) {
      strokeSkyCurve(pen, border.points);
    }
  }
}

/** Whether the box around a segment meets the canvas. */
function isSegmentOnCanvas(
  { height, width }: Viewport,
  start: ScreenPoint,
  end: ScreenPoint,
): boolean {
  return (
    Math.max(start.x, end.x) >= 0 &&
    Math.max(start.y, end.y) >= 0 &&
    Math.min(start.x, end.x) <= width &&
    Math.min(start.y, end.y) <= height
  );
}

/** Each segment of the figures, stroked on its own as the SVG's were. */
function strokeFigures(
  pen: SkyfieldPen,
  segments: SkyfieldScene["sky"]["constellationSegments"],
): void {
  for (const { points } of segments) {
    strokeSkyCurve(pen, points);
  }
}

/** The circle about the pole through the catalog's -45°. */
function strokeMapBoundary({ context, frame }: SkyfieldPen): void {
  const edge = projectSkyPoint(frame, toSkyPoint([0, -45]));

  if (edge !== undefined) {
    context.beginPath();
    context.arc(
      frame.pole.x,
      frame.pole.y,
      Math.hypot(edge.x - frame.pole.x, edge.y - frame.pole.y),
      0,
      2 * Math.PI,
    );
    context.stroke();
  }
}

/** Adds a curve's runs to the path, answering whether any meets the canvas. */
function traceSkyCurve(
  { context, frame }: SkyfieldPen,
  points: readonly (readonly number[])[],
): boolean {
  let previous: ScreenPoint | undefined;
  let [open, visible] = [false, false];

  for (const pair of points) {
    const point = projectSkyPoint(frame, toSkyPoint(pair));

    if (point === undefined || previous === undefined) {
      open = false;
    } else {
      if (!open) {
        context.moveTo(previous.x, previous.y);
        open = true;
      }

      context.lineTo(point.x, point.y);
      visible ||= isSegmentOnCanvas(frame.viewport, previous, point);
    }

    previous = point;
  }

  return visible;
}
