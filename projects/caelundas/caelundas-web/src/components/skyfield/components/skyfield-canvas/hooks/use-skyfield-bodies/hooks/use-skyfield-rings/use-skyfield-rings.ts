import {
  SKYFIELD_DIGNITY_STYLES,
  SKYFIELD_SYNODIC_STYLES,
} from "../../../../../layout-skyfield/layout-skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../skyfield-canvas.constants";
import {
  FALLBACK_LUNAR_PHASE_ANGLES,
  SKYFIELD_MOTION_STYLES,
  SKYFIELD_NEUTRAL_OUTLINE_COLOR,
  SKYFIELD_OUTLINE_RADIUS,
  SKYFIELD_OUTLINE_SIZES,
  SKYFIELD_SHAPE_REACHES,
} from "../../skyfield-bodies.constants";

import type {
  SkyfieldBodyEventDetail,
  SkyfieldBodyOutline,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldPath } from "../../../use-skyfield-shapes/use-skyfield-shapes.types";
import type { UseSkyfieldRingsResult } from "./use-skyfield-rings.types";

// 🧩 Hook

/**
 * Gives the outlines and rings a body's active events draw.
 */
export function useSkyfieldRings(): UseSkyfieldRingsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    computeShapesReach,
    resolveSkyfieldOutline,
    shapeEvent,
    shapeOutline,
  };
}

// 🔏 Private Functions

/** How far right of a body its outline and other shapes reach. */
function computeShapesReach(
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

/** Finds the dignity and the most momentary synodic stage among a body's active events. */
function resolveSkyfieldOutline(
  events: readonly SkyfieldBodyEventDetail[],
): SkyfieldBodyOutline {
  const outline: SkyfieldBodyOutline = {};
  const phases = new Set<string>();

  for (const { kind, slug } of events) {
    const style = SKYFIELD_DIGNITY_STYLES[slug];

    if (kind === "synodic") {
      phases.add(slug);
    } else if (kind === "motion") {
      outline.hasMotion = true;
    } else if (kind === "dignity" && style !== undefined) {
      outline.dignity = { ...style, slug };
    }
  }

  for (const style of SKYFIELD_SYNODIC_STYLES) {
    if (style.phases.some((phase) => phases.has(phase))) {
      outline.stage = style;
      break;
    }
  }

  return outline;
}

/** A lunar apsis's ring, orange when close and grey when far. */
function shapeApsisRing(radius: number, slug: string): SkyfieldPath {
  const close = slug === "perigee" || slug === "advancing";
  const ring = radius * (close ? 2.8 : SKYFIELD_SHAPE_REACHES.lunar_apsis);

  return {
    arcs: [{ radius: ring, x: 0, y: 0 }],
    kind: "path",
    stroke: {
      alpha: 0.75,
      color: close ? "#fb923c" : "#94a3b8",
      dash: close ? [2, 2] : [4, 3],
      screen: true,
      width: 1.3,
    },
  };
}

/** The shape one event draws about a body; dignity and stage share the outline. */
function shapeEvent(
  { kind, slug }: SkyfieldBodyEventDetail,
  {
    phaseDegrees,
    radius,
  }: Readonly<{ phaseDegrees: number | undefined; radius: number }>,
): SkyfieldPath[] {
  if (kind === "helios") {
    return [shapeHeliosRing(radius, slug)];
  }

  if (kind === "lunar_apsis") {
    return [shapeApsisRing(radius, slug)];
  }

  if (kind === "lunar_phase") {
    return shapePhase(
      Math.max(14, radius * 2.8),
      phaseDegrees ?? FALLBACK_LUNAR_PHASE_ANGLES[slug] ?? 180,
    );
  }

  // Dignity and synodic stage draw the outline instead.
  return kind === "motion" ? shapeMotion(radius, slug) : [];
}

/** The Sun's ring, warm at perihelion and cool at aphelion. */
function shapeHeliosRing(radius: number, slug: string): SkyfieldPath {
  const warm = slug === "perihelion" || slug === "advancing";

  return {
    arcs: [{ radius: radius * SKYFIELD_SHAPE_REACHES.helios, x: 0, y: 0 }],
    kind: "path",
    stroke: {
      alpha: 0.7,
      color: warm ? "#f59e0b" : "#93c5fd",
      dash: warm ? [3, 2] : [5, 3],
      screen: true,
      width: 1.4,
    },
  };
}

/** A station's two rings, or the arrowed arcs of a moving body. */
function shapeMotion(radius: number, slug: string): SkyfieldPath[] {
  if (slug.startsWith("station")) {
    return [
      {
        arcs: [{ radius: radius * SKYFIELD_SHAPE_REACHES.motion, x: 0, y: 0 }],
        fill: { alpha: 0.22, color: "#fbbf24" },
        kind: "path",
        stroke: { alpha: 0.95, color: "#fbbf24", screen: true, width: 1.6 },
      },
      {
        arcs: [{ radius: radius * 2.2, x: 0, y: 0 }],
        kind: "path",
        stroke: { alpha: 1, color: "#fde68a", screen: true, width: 1.1 },
      },
    ];
  }

  const style =
    SKYFIELD_MOTION_STYLES[slug === "retrograde" ? "retrograde" : "prograde"];
  const ring = Math.max(style.minimumRing, radius * style.scale);
  const { color, sign } = style;
  const alpha = Number(style.opacity);
  const endX = ring * 0.819;
  const endY = ring * 0.574;

  const paths: SkyfieldPath[] = [];

  // The top arc and arrow, then the same turned half way round.
  for (const half of [1, -1]) {
    const arc: SkyfieldPath = {
      arcs: [
        {
          counter: sign < 0,
          end: Math.atan2(-endY * half, sign * endX * half),
          radius: ring,
          start: Math.atan2(-endY * half, -sign * endX * half),
          x: 0,
          y: 0,
        },
      ],
      kind: "path",
      // Arcs grow with the mark.
      stroke: { alpha, cap: "round", color, width: Number(style.width) },
    };
    const arrow: SkyfieldPath = {
      closed: true,
      fill: { alpha, color },
      kind: "path",
      runs: [
        [
          { x: sign * (endX + 1.38) * half, y: (1.97 - endY) * half },
          { x: sign * (endX + 1.06) * half, y: (-endY - 3.19) * half },
          { x: sign * (endX - 3.36) * half, y: (-endY - 0.09) * half },
        ],
      ],
    };

    paths.push(arc, arrow);
  }

  return paths;
}

/** A dignity's soft glow, then the synodic stage's polygon in its color. */
function shapeOutline(
  radius: number,
  events: readonly SkyfieldBodyEventDetail[],
): SkyfieldPath[] {
  const { dignity, hasMotion = false, stage } = resolveSkyfieldOutline(events);
  const paths: SkyfieldPath[] = [];

  if (dignity !== undefined) {
    paths.push({
      arcs: [{ radius: radius * 2.3, x: 0, y: 0 }],
      glow: dignity.color,
      kind: "path",
    });
  }

  if (stage !== undefined) {
    // The glow ends inside the motion arrows.
    const size = SKYFIELD_OUTLINE_SIZES[hasMotion ? "arrows" : "glow"];
    const scale = (radius * size) / SKYFIELD_OUTLINE_RADIUS;

    paths.push({
      closed: true,
      kind: "path",
      runs: [
        stage.points.split(" ").map((pair) => {
          const [x, y] = pair.split(",");

          return { x: Number(x) * scale, y: Number(y) * scale };
        }),
      ],
      stroke: {
        alpha: 0.9,
        color: dignity?.color ?? SKYFIELD_NEUTRAL_OUTLINE_COLOR,
        join: "round",
        width: 1.4,
      },
    });
  }

  return paths;
}

/** The Moon's disc, lit to its angle from the Sun. */
function shapePhase(disc: number, degrees: number): SkyfieldPath[] {
  const cosine = Math.cos(degrees * RADIANS_PER_DEGREE);
  const illumination = (1 - cosine) / 2;
  const arcs = [{ radius: disc, x: 0, y: 0 }];

  if (illumination <= 0.015) {
    return [
      {
        arcs,
        fill: { alpha: 0.72, color: "#04060f" },
        kind: "path",
        stroke: {
          alpha: 0.88,
          color: "#94a3b8",
          dash: [2.5, 2.5],
          screen: true,
          width: 1.3,
        },
      },
    ];
  }

  if (illumination >= 0.985) {
    return [
      {
        arcs: [{ radius: disc * 1.18, x: 0, y: 0 }],
        fill: { alpha: 0.16, color: "#fef9c3" },
        kind: "path",
      },
      {
        arcs,
        fill: { alpha: 0.58, color: "#fef9c3" },
        kind: "path",
        stroke: { alpha: 0.92, color: "#fef08a", screen: true, width: 1.4 },
      },
    ];
  }

  const waxing = degrees < 180;
  const gibbous = waxing ? cosine < 0 : cosine > 0;
  const quarter = Math.PI / 2;

  return [
    {
      arcs,
      fill: { alpha: 0.68, color: "#060916" },
      kind: "path",
      stroke: { alpha: 0.78, color: "#cbd5e1", screen: true, width: 1.2 },
    },
    // The lit limb, then back along the terminator's half ellipse.
    {
      arcs: [
        {
          counter: !waxing,
          end: quarter,
          radius: disc,
          start: -quarter,
          x: 0,
          y: 0,
        },
        {
          counter: !gibbous,
          end: -quarter,
          radius: disc,
          radiusX: Math.max(0.01, disc * Math.abs(cosine)),
          start: quarter,
          x: 0,
          y: 0,
        },
      ],
      fill: { alpha: 0.58, color: "#fef9c3" },
      kind: "path",
    },
  ];
}
