import {
  FALLBACK_LUNAR_PHASE_ANGLES,
  SKYFIELD_MOTION_STYLES,
  SKYFIELD_NEUTRAL_OUTLINE_COLOR,
  SKYFIELD_OUTLINE_RADIUS,
  SKYFIELD_OUTLINE_SIZES,
  SKYFIELD_SHAPE_REACHES,
} from "../../../../../../components/layout-skyfield/layout-skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../../use-skyfield-camera/use-skyfield-camera.constants";
import { resolveSkyfieldOutline } from "../../../../../use-skyfield-overrides/skyfield-store.utilities";

import type {
  SkyfieldBodyEventDetail,
  SkyfieldBodyOutline,
} from "../../../../../use-skyfield/skyfield.types";
import type { ScreenPoint } from "../../../../skyfield-projection.types";
import type { SkyfieldPen } from "../../use-skyfield-paint.types";
import type { SkyfieldRing } from "./use-skyfield-bodies.types";

// 🌎 Public Functions

/** How far right of a body its outline and other shapes reach. */
export function computeShapesReach(
  radius: number,
  events: readonly SkyfieldBodyEventDetail[],
): number {
  const { hasMotion = false, stage } = resolveSkyfieldOutline(events);
  // The hexagon, the widest outline, reaches a tenth past the circle.
  let reach =
    stage === undefined
      ? 0
      : SKYFIELD_OUTLINE_SIZES[hasMotion ? "arrows" : "glow"] * 1.1;

  for (const { kind } of events) {
    reach = Math.max(reach, SKYFIELD_SHAPE_REACHES[kind]);
  }

  return radius * reach;
}

/** Draws a body's glow, stage polygon and event rings about its place. */
export function drawBodyShapes(
  pen: SkyfieldPen,
  body: Readonly<{
    events: readonly SkyfieldBodyEventDetail[];
    phaseDegrees: number | undefined;
    point: ScreenPoint;
    radius: number;
  }>,
): void {
  const { events, phaseDegrees, point, radius } = body;
  const outline = resolveSkyfieldOutline(events);

  pen.context.save();
  pen.context.translate(point.x, point.y);
  pen.context.scale(pen.markScale, pen.markScale);
  drawDignityGlow(pen, radius, outline);
  drawStagePolygon(pen, radius, outline);

  // Dignity and synodic stage share the outline, so they add no shape here.
  for (const event of events) {
    drawEventShape(pen, event, { phaseDegrees, radius });
  }

  pen.context.restore();
}

// 🔏 Private Functions

/** A lunar apsis's ring, orange when close and grey when far. */
function createApsisRing(radius: number, slug: string): SkyfieldRing {
  const close = slug === "perigee" || slug === "advancing";

  return {
    radius: radius * (close ? 2.8 : SKYFIELD_SHAPE_REACHES.lunar_apsis),
    stroke: {
      alpha: 0.75,
      color: close ? "#fb923c" : "#94a3b8",
      dash: close ? [2, 2] : [4, 3],
      width: 1.3,
    },
  };
}

/** The Sun's ring, warm at perihelion and cool at aphelion. */
function createHeliosRing(radius: number, slug: string): SkyfieldRing {
  const warm = slug === "perihelion" || slug === "advancing";

  return {
    radius: radius * SKYFIELD_SHAPE_REACHES.helios,
    stroke: {
      alpha: 0.7,
      color: warm ? "#f59e0b" : "#93c5fd",
      dash: warm ? [3, 2] : [5, 3],
      width: 1.4,
    },
  };
}

/** A dignity's soft glow in its color. */
function drawDignityGlow(
  { context }: SkyfieldPen,
  radius: number,
  { dignity }: SkyfieldBodyOutline,
): void {
  if (dignity === undefined) {
    return;
  }

  const reach = radius * 2.3;
  const glow = context.createRadialGradient(0, 0, 0, 0, 0, reach);

  glow.addColorStop(0.5, `${dignity.color}f2`);
  glow.addColorStop(1, `${dignity.color}00`);
  context.globalAlpha = 1;
  context.fillStyle = glow;
  context.beginPath();
  context.arc(0, 0, reach, 0, 2 * Math.PI);
  context.fill();
}

/** The shape one event draws about its body; dignity and stage draw none. */
function drawEventShape(
  pen: SkyfieldPen,
  { kind, slug }: SkyfieldBodyEventDetail,
  {
    phaseDegrees,
    radius,
  }: Readonly<{ phaseDegrees: number | undefined; radius: number }>,
): void {
  if (kind === "lunar_phase") {
    drawPhase(
      pen,
      Math.max(14, radius * 2.8),
      phaseDegrees ?? FALLBACK_LUNAR_PHASE_ANGLES[slug] ?? 180,
    );

    return;
  }

  if (kind === "motion") {
    drawMotion(pen, radius, slug);

    return;
  }

  if (kind === "helios") {
    drawRing(pen, createHeliosRing(radius, slug));
  } else if (kind === "lunar_apsis") {
    drawRing(pen, createApsisRing(radius, slug));
  }
}

/** A station's rings, or the arrowed arcs of a moving body. */
function drawMotion(pen: SkyfieldPen, radius: number, slug: string): void {
  if (slug === "station") {
    drawStation(pen, radius);

    return;
  }

  const { context } = pen;
  const style =
    SKYFIELD_MOTION_STYLES[slug === "retrograde" ? "retrograde" : "prograde"];
  const ring = Math.max(style.minimumRing, radius * style.scale);

  context.globalAlpha = Number(style.opacity);
  context.strokeStyle = style.color;
  context.fillStyle = style.color;
  // Arcs grow with the mark, as the SVG's paths did.
  context.lineWidth = Number(style.width);
  context.lineCap = "round";
  context.setLineDash([]);

  // The top arc and arrow, then the same turned half way round.
  for (const half of [1, -1]) {
    drawMotionArc(context, { half, ring, sign: style.sign });
  }
}

/** One arc about the body and the arrow at its leading end. */
function drawMotionArc(
  context: CanvasRenderingContext2D,
  { half, ring, sign }: Readonly<{ half: number; ring: number; sign: number }>,
): void {
  const endX = ring * 0.819;
  const endY = ring * 0.574;

  context.beginPath();
  context.arc(
    0,
    0,
    ring,
    Math.atan2(-endY * half, -sign * endX * half),
    Math.atan2(-endY * half, sign * endX * half),
    sign < 0,
  );
  context.stroke();
  context.beginPath();
  context.moveTo(sign * (endX + 1.38) * half, (1.97 - endY) * half);
  context.lineTo(sign * (endX + 1.06) * half, (-endY - 3.19) * half);
  context.lineTo(sign * (endX - 3.36) * half, (-endY - 0.09) * half);
  context.closePath();
  context.fill();
}

/** The Moon's disc, lit to its angle from the Sun. */
function drawPhase(pen: SkyfieldPen, disc: number, degrees: number): void {
  const { context } = pen;
  const cosine = Math.cos(degrees * RADIANS_PER_DEGREE);
  const illumination = (1 - cosine) / 2;

  if (illumination <= 0.015) {
    drawRing(pen, {
      fill: { alpha: 0.72, color: "#04060f" },
      radius: disc,
      stroke: { alpha: 0.88, color: "#94a3b8", dash: [2.5, 2.5], width: 1.3 },
    });
  } else if (illumination >= 0.985) {
    drawRing(pen, {
      fill: { alpha: 0.16, color: "#fef9c3" },
      radius: disc * 1.18,
    });
    drawRing(pen, {
      fill: { alpha: 0.58, color: "#fef9c3" },
      radius: disc,
      stroke: { alpha: 0.92, color: "#fef08a", width: 1.4 },
    });
  } else {
    const waxing = degrees < 180;
    const gibbous = waxing ? cosine < 0 : cosine > 0;

    drawRing(pen, {
      fill: { alpha: 0.68, color: "#060916" },
      radius: disc,
      stroke: { alpha: 0.78, color: "#cbd5e1", width: 1.2 },
    });
    // The lit limb, then back along the terminator's half ellipse.
    context.beginPath();
    context.arc(0, 0, disc, -Math.PI / 2, Math.PI / 2, !waxing);
    context.ellipse(
      0,
      0,
      Math.max(0.01, disc * Math.abs(cosine)),
      disc,
      0,
      Math.PI / 2,
      -Math.PI / 2,
      !gibbous,
    );
    context.globalAlpha = 0.58;
    context.fillStyle = "#fef9c3";
    context.fill();
  }
}

/** A circle filled, stroked or both. */
function drawRing(
  pen: SkyfieldPen,
  { fill, radius, stroke }: SkyfieldRing,
): void {
  const { context, markScale } = pen;

  context.beginPath();
  context.arc(0, 0, radius, 0, 2 * Math.PI);

  if (fill !== undefined) {
    context.globalAlpha = fill.alpha;
    context.fillStyle = fill.color;
    context.fill();
  }

  if (stroke !== undefined) {
    context.globalAlpha = stroke.alpha;
    context.strokeStyle = stroke.color;
    context.lineWidth = stroke.width / markScale;
    context.lineCap = "butt";
    // Every ring's dash is one mark and one gap.
    const [on, off = 0] = stroke.dash ?? [];

    context.setLineDash(
      on === undefined ? [] : [on / markScale, off / markScale],
    );
    context.stroke();
  }
}

/** The synodic stage's polygon, in the dignity's color. */
function drawStagePolygon(
  { context }: SkyfieldPen,
  radius: number,
  { dignity, hasMotion = false, stage }: SkyfieldBodyOutline,
): void {
  if (stage === undefined) {
    return;
  }

  // The glow ends inside the motion arrows.
  const size = SKYFIELD_OUTLINE_SIZES[hasMotion ? "arrows" : "glow"];
  const scale = (radius * size) / SKYFIELD_OUTLINE_RADIUS;

  context.globalAlpha = 0.9;
  context.strokeStyle = dignity?.color ?? SKYFIELD_NEUTRAL_OUTLINE_COLOR;
  context.lineWidth = 1.4;
  context.lineJoin = "round";
  context.setLineDash([]);
  context.beginPath();

  for (const pair of stage.points.split(" ")) {
    const [x, y] = pair.split(",");

    context.lineTo(Number(x) * scale, Number(y) * scale);
  }

  context.closePath();
  context.stroke();
}

/** The two rings of a body standing still. */
function drawStation(pen: SkyfieldPen, radius: number): void {
  drawRing(pen, {
    fill: { alpha: 0.22, color: "#fbbf24" },
    radius: radius * SKYFIELD_SHAPE_REACHES.motion,
    stroke: { alpha: 0.95, color: "#fbbf24", width: 1.6 },
  });
  drawRing(pen, {
    radius: radius * 2.2,
    stroke: { alpha: 1, color: "#fde68a", width: 1.1 },
  });
}
