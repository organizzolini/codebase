import {
  SKYFIELD_BODY_EMOJIS,
  SKYFIELD_EMOJI_FONT,
  SKYFIELD_HALO_COLOR,
  SKYFIELD_LABEL_FONT,
} from "../../skyfield-canvas.constants";
import {
  computeMarkScale,
  computeStrokeScale,
  resolveSkyfieldIconFiles,
  scaleStroke,
  splitEventLabelSymbols,
} from "../../skyfield-canvas.utilities";

import {
  ASPECT_STROKES,
  SKYFIELD_ASPECT_EMOJIS,
} from "./skyfield-bodies.constants";
import {
  computeShapesReach,
  shapeEvent,
  shapeOutline,
} from "./skyfield-rings.utilities";

import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type {
  SkyfieldMark,
  SkyfieldPath,
  SkyfieldShape,
  SkyfieldStroke,
} from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  ScreenPoint,
  SkyfieldView,
} from "../use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldBadge,
  UseSkyfieldBodiesProperties,
} from "./use-skyfield-bodies.types";

// 🌎 Public Functions

/** Every body's event shapes, then every body and its label above them. */
export function shapeBodies(
  { bodies, frame, moonPhaseDegrees: phaseDegrees }: SkyfieldView,
  almanac: UseSkyfieldBodiesProperties["almanac"],
  symbols: CalendarSymbols,
): SkyfieldShape[] {
  const scale = computeMarkScale(frame.zoom);
  const rings: SkyfieldShape[] = [];
  const marks: SkyfieldShape[] = [];

  for (const { point, row } of bodies) {
    const { radius, slug } = row;
    const events = almanac?.bodyEvents.get(slug) ?? [];
    const parts = shapeOutline(radius, events);

    for (const event of events) {
      parts.push(...shapeEvent(event, { phaseDegrees, radius }));
    }

    for (const part of parts) {
      rings.push({ ...part, origin: point, scale });
    }

    const reach = computeShapesReach(radius, events);

    marks.push(...shapeBody(row, point, { reach, scale, symbols }));
  }

  return [...rings, ...marks];
}

/**
 * The aspect chords and then their badges, then each eclipse's glow, dashed
 * chord and name.
 */
export function shapeChords(
  { aspects, eclipses, frame }: SkyfieldView,
  {
    highlight,
    symbols,
  }: Readonly<{
    highlight: string | undefined;
    symbols: CalendarSymbols;
  }>,
): SkyfieldShape[] {
  const strokeScale = computeStrokeScale(frame);
  const scale = computeMarkScale(frame.zoom);
  const shapes: SkyfieldShape[] = [];
  const badges: SkyfieldShape[] = [];

  for (const { end, row, separationDegrees, start } of aspects) {
    const hovered =
      highlight === `aspect:${row.slug}:${row.bodyASlug}:${row.bodyBSlug}`;
    const stroke: SkyfieldStroke = {
      ...ASPECT_STROKES[row.group],
      cap: "round",
      color: row.color,
    };

    shapes.push({
      kind: "path",
      runs: [[start, end]],
      stroke: scaleStroke(
        // Brighter and wider while hovered.
        hovered ? { ...stroke, alpha: 1, width: 2.8 } : stroke,
        strokeScale,
      ),
    });
    badges.push(
      ...shapeAspectBadge(
        { end, row, separationDegrees, start },
        { scale, symbols },
      ),
    );
  }

  shapes.push(...badges);

  for (const { end, row, start } of eclipses) {
    const { label, symbols: named } = splitEventLabelSymbols(row.name);
    const line: SkyfieldPath = { kind: "path", runs: [[start, end]] };
    const stroke = { cap: "round", color: row.color } as const;

    shapes.push(
      {
        ...line,
        stroke: scaleStroke({ ...stroke, alpha: 0.24, width: 6 }, strokeScale),
      },
      {
        ...line,
        stroke: scaleStroke(
          { ...stroke, alpha: 0.95, dash: [6, 3], width: 2.4 },
          strokeScale,
        ),
      },
      ...shapeBadge(
        { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
        {
          color: row.color,
          iconY: -15.5,
          symbols: named || (row.kind === "solar" ? "☀\uFE0F" : "🌙"),
          text: label,
          textY: -6,
        },
        { backed: false, scale, symbols },
      ),
    );
  }

  return shapes;
}

// 🔏 Private Functions

/** An aspect's symbol and separation, halfway along its chord. */
function shapeAspectBadge(
  { end, row, separationDegrees, start }: SkyfieldView["aspects"][number],
  { scale, symbols }: Readonly<{ scale: number; symbols: CalendarSymbols }>,
): SkyfieldShape[] {
  const slug = row.compoundSlug ?? row.slug;

  return shapeBadge(
    { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
    {
      color: row.color,
      iconY: -6.5,
      name: slug,
      symbols: SKYFIELD_ASPECT_EMOJIS[slug] ?? row.glyph,
      text: `${separationDegrees.toFixed(1)}°`,
      textY: 4,
    },
    { backed: true, scale, symbols },
  );
}

/** Outlined words with icons or emoji; a backed one has a disc keeping its icon clear. */
function shapeBadge(
  point: ScreenPoint,
  { color, iconY, name, symbols: emoji, text, textY }: SkyfieldBadge,
  {
    backed,
    scale,
    symbols,
  }: Readonly<{ backed: boolean; scale: number; symbols: CalendarSymbols }>,
): SkyfieldShape[] {
  const icons =
    symbols === "glyphs" ? resolveSkyfieldIconFiles(emoji, name) : [];
  const glyphs = icons.length > 0;
  const start = -(icons.length * 13 + text.length * 6.2 + 3) / 2;
  const badge: SkyfieldMark = {
    alpha: 1,
    icons: icons.map(({ url }, index) => ({
      color,
      size: 13,
      url,
      x: start + index * 13,
      y: iconY,
    })),
    kind: "mark",
    point,
    scale,
    texts: [
      {
        align: glyphs ? "left" : "center",
        color,
        font: `600 11px ${glyphs ? SKYFIELD_LABEL_FONT : SKYFIELD_EMOJI_FONT}`,
        halo: true,
        size: 11,
        text: glyphs ? text : [emoji, text].filter(Boolean).join(" "),
        x: glyphs ? start + icons.length * 13 + 3 : 0,
        y: textY,
      },
    ],
  };
  const disc: SkyfieldPath = {
    arcs: [{ radius: 8, x: start + icons.length * 6.5, y: 0 }],
    fill: { alpha: 0.72, color: SKYFIELD_HALO_COLOR },
    kind: "path",
    origin: point,
    scale,
  };

  return backed && glyphs ? [disc, badge] : [badge];
}

/** A body's disc, then its label slid clear of its shapes. */
function shapeBody(
  body: SkyfieldView["bodies"][number]["row"],
  point: ScreenPoint,
  {
    reach,
    scale,
    symbols,
  }: Readonly<{ reach: number; scale: number; symbols: CalendarSymbols }>,
): SkyfieldShape[] {
  const { color, name, radius, slug } = body;
  const emoji = SKYFIELD_BODY_EMOJIS[slug] ?? "";
  const icons = symbols === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];
  const start = radius + 5;
  const left = start + Math.max(0, reach + 2 - start);
  const words = icons.length > 0 ? name : [emoji, name].join(" ").trim();

  return [
    {
      arcs: [{ radius, x: 0, y: 0 }],
      fill: { alpha: 1, color },
      kind: "path",
      origin: point,
      scale,
      stroke: {
        alpha: 1,
        // Round caps leave no notch where the circle's ends meet.
        cap: "round",
        color: SKYFIELD_HALO_COLOR,
        screen: true,
        width: 1,
      },
    },
    {
      alpha: 1,
      icons: icons.map(({ url }, index) => ({
        color,
        size: 13,
        url,
        x: left + index * 13,
        y: -6.5,
      })),
      kind: "mark",
      point,
      scale,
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
    },
  ];
}
