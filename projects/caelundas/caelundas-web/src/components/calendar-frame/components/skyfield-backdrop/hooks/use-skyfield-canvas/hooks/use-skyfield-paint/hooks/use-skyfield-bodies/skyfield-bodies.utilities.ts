import {
  resolveSkyfieldIconFiles,
  splitEventLabelSymbols,
} from "../../../../../use-skyfield-camera/skyfield-symbols.utilities";
import {
  RADIANS_PER_DEGREE,
  SKYFIELD_ASPECT_EMOJIS,
  SKYFIELD_BODY_EMOJIS,
  SKYFIELD_EMOJI_FONT,
  SKYFIELD_LABEL_FONT,
} from "../../../../../use-skyfield-camera/use-skyfield-camera.constants";
import { projectSkyPoint } from "../../../../skyfield-projection.utilities";
import { drawSkyfieldMark } from "../use-skyfield-marks/skyfield-mark.utilities";
import { SKYFIELD_HALO_COLOR } from "../use-skyfield-marks/skyfield-marks.constants";
import { applyStroke } from "../use-skyfield-strokes/skyfield-lines.utilities";

import { ASPECT_STROKES, OBLIQUITY_DEGREES } from "./skyfield-bodies.constants";
import {
  computeShapesReach,
  drawBodyShapes,
} from "./skyfield-shapes.utilities";

import type { CalendarSymbols } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type {
  SkyfieldAlmanacAspect,
  SkyfieldAlmanacEclipse,
} from "../../../../../use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyPoint,
} from "../../../../skyfield-projection.types";
import type {
  SkyfieldMark,
  SkyfieldPen,
  SkyfieldScene,
  SkyfieldSceneBody,
  SkyfieldStroke,
} from "../../use-skyfield-paint.types";
import type { SkyfieldBadge, SkyfieldChord } from "./use-skyfield-bodies.types";

// 🌎 Public Functions

/** The ecliptic longitude in degrees of a point of the sky. */
export function computeEclipticLongitude([hours, degrees]: SkyPoint): number {
  const ascension = hours * 15 * RADIANS_PER_DEGREE;
  const obliquity = OBLIQUITY_DEGREES * RADIANS_PER_DEGREE;

  return (
    Math.atan2(
      Math.sin(ascension) * Math.cos(obliquity) +
        Math.tan(degrees * RADIANS_PER_DEGREE) * Math.sin(obliquity),
      Math.cos(ascension),
    ) / RADIANS_PER_DEGREE
  );
}

/** The angle between two bodies along the ecliptic, from 0 to 180. */
export function computeSeparation(first: SkyPoint, second: SkyPoint): number {
  const difference =
    computeEclipticLongitude(first) - computeEclipticLongitude(second);

  return Math.abs(((((difference + 540) % 360) + 360) % 360) - 180);
}

/** The aspect chords, then their badges, between bodies that show. */
export function drawAspects(pen: SkyfieldPen, scene: SkyfieldScene): void {
  const badges: SkyfieldMark[] = [];

  for (const aspect of scene.almanac?.aspects ?? []) {
    const chord = findChord(pen, scene, [aspect.bodyASlug, aspect.bodyBSlug]);

    if (chord === undefined) {
      continue;
    }

    const { end, first, second, start } = chord;

    strokeChord(pen, chord, readAspectStroke(aspect, scene.highlight));
    badges.push(
      createBadge(scene, midpoint(start, end), {
        color: aspect.color,
        iconY: -6.5,
        symbols:
          SKYFIELD_ASPECT_EMOJIS[aspect.compoundSlug ?? aspect.slug] ??
          aspect.glyph,
        text: `${computeSeparation(first.point, second.point).toFixed(1)}°`,
        textY: 4,
      }),
    );
  }

  for (const badge of badges) {
    drawAspectBadge(pen, badge);
  }
}

/** Every body's event shapes, then every body and its label above them. */
export function drawBodies(pen: SkyfieldPen, scene: SkyfieldScene): void {
  const phaseDegrees = computePhaseDegrees(scene.bodies);
  const marks: SkyfieldMark[] = [];

  for (const body of scene.bodies) {
    const point = projectSkyPoint(pen.frame, body.point);

    if (point === undefined) {
      continue;
    }

    const events = scene.almanac?.bodyEvents.get(body.slug) ?? [];

    if (events.length > 0) {
      drawBodyShapes(pen, { events, phaseDegrees, point, radius: body.radius });
    }

    marks.push(
      createBodyMark(body, point, {
        reach: computeShapesReach(body.radius, events),
        symbols: scene.symbols,
      }),
    );
  }

  for (const mark of marks) {
    drawSkyfieldMark(pen, mark);
  }
}

/** Each eclipse's glow, dashed chord and name between the Sun and Moon. */
export function drawEclipses(pen: SkyfieldPen, scene: SkyfieldScene): void {
  const chord = findChord(pen, scene, ["sun", "moon"]);

  if (chord === undefined) {
    return;
  }

  for (const eclipse of scene.almanac?.eclipses ?? []) {
    drawEclipse(pen, scene, { chord, eclipse });
  }
}

// 🔏 Private Functions

/** The Moon's angle east of the Sun, when both are drawn. */
function computePhaseDegrees(
  bodies: readonly SkyfieldSceneBody[],
): number | undefined {
  const sun = bodies.find((body) => body.slug === "sun");
  const moon = bodies.find((body) => body.slug === "moon");

  if (sun === undefined || moon === undefined) {
    return undefined;
  }

  const east =
    computeEclipticLongitude(moon.point) - computeEclipticLongitude(sun.point);

  return ((east % 360) + 360) % 360;
}

/** Outlined words beside tinted icons, or after the emoji. */
function createBadge(
  scene: SkyfieldScene,
  point: ScreenPoint,
  { color, iconY, symbols, text, textY }: SkyfieldBadge,
): SkyfieldMark {
  const icons =
    scene.symbols === "glyphs" ? resolveSkyfieldIconFiles(symbols) : [];
  const glyphs = icons.length > 0;
  const textWidth = text.length > 0 ? text.length * 6.2 + 3 : 0;
  const start = -(icons.length * 13 + textWidth) / 2;
  const words = glyphs ? text : [symbols, text].filter(Boolean).join(" ");

  return {
    alpha: 1,
    icons: icons.map(({ url }, index) => ({
      color,
      size: 13,
      url,
      x: start + index * 13,
      y: iconY,
    })),
    point,
    texts: [
      {
        align: glyphs ? "left" : "center",
        color,
        font: `600 11px ${glyphs ? SKYFIELD_LABEL_FONT : SKYFIELD_EMOJI_FONT}`,
        halo: true,
        size: 11,
        text: words,
        x: glyphs ? start + icons.length * 13 + 3 : 0,
        y: textY,
      },
    ],
  };
}

/** A body's disc and label, the label slid clear of its shapes. */
function createBodyMark(
  body: SkyfieldSceneBody,
  point: ScreenPoint,
  { reach, symbols }: Readonly<{ reach: number; symbols: CalendarSymbols }>,
): SkyfieldMark {
  const { color, name, radius, slug } = body;
  const emoji = SKYFIELD_BODY_EMOJIS[slug] ?? "";
  const icons = symbols === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];
  const start = radius + 5;
  const left = start + Math.max(0, reach + 2 - start);
  const words = icons.length > 0 ? name : [emoji, name].join(" ").trim();

  return {
    alpha: 1,
    disc: {
      alpha: 1,
      color,
      radius,
      stroke: SKYFIELD_HALO_COLOR,
      x: 0,
    },
    icons: icons.map(({ url }, index) => ({
      color,
      size: 13,
      url,
      x: left + index * 13,
      y: -6.5,
    })),
    point,
    texts: [
      {
        align: "left",
        color,
        font: `600 12px ${icons.length > 0 ? SKYFIELD_LABEL_FONT : SKYFIELD_EMOJI_FONT}`,
        size: 12,
        text: words,
        x: icons.length > 0 ? left + icons.length * 13 + 3 : left,
        y: 4,
      },
    ],
  };
}

/** A badge on a dark disc, which keeps the first icon clear of the chord. */
function drawAspectBadge(pen: SkyfieldPen, badge: SkyfieldMark): void {
  const [icon] = badge.icons;

  drawSkyfieldMark(pen, {
    ...badge,
    disc: icon && {
      alpha: 0.72,
      color: "#04060f",
      radius: 8,
      x: icon.x + badge.icons.length * 6.5,
    },
  });
}

/** One eclipse's two strokes and its badge. */
function drawEclipse(
  pen: SkyfieldPen,
  scene: SkyfieldScene,
  {
    chord,
    eclipse,
  }: Readonly<{ chord: SkyfieldChord; eclipse: SkyfieldAlmanacEclipse }>,
): void {
  const { label, symbols } = splitEventLabelSymbols(eclipse.name);
  const hovered = scene.highlight === `eclipse:${eclipse.kind}`;
  const stroke = { cap: "round", color: eclipse.color } as const;

  strokeChord(pen, chord, { ...stroke, alpha: 0.24, width: 6 });
  strokeChord(pen, chord, {
    ...stroke,
    alpha: hovered ? 1 : 0.95,
    dash: [6, 3],
    width: hovered ? 2.8 : 2.4,
  });
  drawSkyfieldMark(
    pen,
    createBadge(scene, midpoint(chord.start, chord.end), {
      color: eclipse.color,
      iconY: -15.5,
      symbols: symbols || (eclipse.kind === "solar" ? "☀\uFE0F" : "🌙"),
      text: label,
      textY: -6,
    }),
  );
}

/** The two named bodies, when both are in the scene and show. */
function findChord(
  { frame }: SkyfieldPen,
  { bodies }: SkyfieldScene,
  [firstSlug, secondSlug]: readonly [string, string],
): SkyfieldChord | undefined {
  const first = bodies.find((body) => body.slug === firstSlug);
  const second = bodies.find((body) => body.slug === secondSlug);
  const start = first && projectSkyPoint(frame, first.point);
  const end = second && projectSkyPoint(frame, second.point);

  return first && second && start && end
    ? { end, first, second, start }
    : undefined;
}

/** Halfway between two places on the screen. */
function midpoint(first: ScreenPoint, second: ScreenPoint): ScreenPoint {
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
}

/** An aspect chord's stroke, brighter and wider while hovered. */
function readAspectStroke(
  aspect: SkyfieldAlmanacAspect,
  highlight: string | undefined,
): SkyfieldStroke {
  const stroke: SkyfieldStroke = {
    ...ASPECT_STROKES[aspect.group],
    cap: "round",
    color: aspect.color,
  };

  return highlight ===
    `aspect:${aspect.slug}:${aspect.bodyASlug}:${aspect.bodyBSlug}`
    ? { ...stroke, alpha: 1, width: 2.8 }
    : stroke;
}

/** A straight line across the screen. */
function strokeChord(
  pen: SkyfieldPen,
  { end, start }: SkyfieldChord,
  stroke: SkyfieldStroke,
): void {
  applyStroke(pen, stroke);
  pen.context.beginPath();
  pen.context.moveTo(start.x, start.y);
  pen.context.lineTo(end.x, end.y);
  pen.context.stroke();
}
