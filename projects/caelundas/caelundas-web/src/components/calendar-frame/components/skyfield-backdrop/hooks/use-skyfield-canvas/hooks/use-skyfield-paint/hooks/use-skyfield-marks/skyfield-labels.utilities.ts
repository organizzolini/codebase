import { resolveSkyfieldIconFiles } from "../../../../../use-skyfield-camera/skyfield-symbols.utilities";
import {
  SKYFIELD_EMOJI_FONT,
  SKYFIELD_LABEL_FONT,
  SKYFIELD_SIGN_EMOJIS,
  SKYFIELD_WHEEL_EMOJIS,
} from "../../../../../use-skyfield-camera/use-skyfield-camera.constants";
import { projectSkyPoint } from "../../../../skyfield-projection.utilities";
import {
  applyStroke,
  strokeSkyCurve,
  toSkyPoint,
} from "../use-skyfield-strokes/skyfield-lines.utilities";

import { computeMarkScale, drawSkyfieldMark } from "./skyfield-mark.utilities";
import { SKYFIELD_SYMBOL_FONT } from "./skyfield-marks.constants";

import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { CalendarSymbols } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
} from "../../../../skyfield-projection.types";
import type {
  SkyfieldBox,
  SkyfieldKeyedMark,
  SkyfieldLabelBox,
  SkyfieldMark,
  SkyfieldPen,
  SkyfieldScene,
  SkyfieldStyle,
} from "../../use-skyfield-paint.types";

// 🌎 Public Functions

/** Draws the sign glyphs. */
export function drawSignLabels(
  pen: SkyfieldPen,
  scene: SkyfieldScene,
  style: SkyfieldStyle,
): void {
  for (const mark of listSignLabels(scene, pen.frame, style)) {
    drawSkyfieldMark(pen, mark);
  }
}

/**
 * The ticks, the season's arc, each spoke under its name, then the season
 * names, hexadecans and apsides.
 */
export function drawWheel(pen: SkyfieldPen, scene: SkyfieldScene): void {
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
    applyStroke(pen, { alpha: 0.45, color: activeSeasonArc.color, width: 4 });
    strokeSkyCurve(pen, activeSeasonArc.points);
  }

  for (const division of wheelDivisions) {
    drawDivision(pen, division, scene.symbols);
  }

  for (const mark of listSeasonLabels(scene, pen.frame)) {
    drawSkyfieldMark(pen, mark);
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

  for (const mark of listApsisLabels(scene, pen.frame)) {
    drawSkyfieldMark(pen, mark);
  }
}

/** The zodiac signs' glyphs beside their boundaries. */
export function listSignLabels(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
  ecliptic: Readonly<{ eclipticColor: string; eclipticOpacity: number }>,
): SkyfieldKeyedMark[] {
  const color = ecliptic.eclipticColor;
  const alpha = Math.min(1, Math.max(ecliptic.eclipticOpacity * 3, 0.72));
  const marks: SkyfieldKeyedMark[] = [];

  for (const { point: pair, sign } of scene.sky.signLabels) {
    const point = projectSkyPoint(frame, toSkyPoint(pair));
    const emoji = SKYFIELD_SIGN_EMOJIS[sign];

    if (point === undefined || emoji === undefined) {
      continue;
    }

    const icons =
      scene.symbols === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];

    marks.push({
      alpha,
      icons: icons.map(({ url }, index) => ({
        color,
        size: 15,
        url,
        x: -7.5 + index * 15,
        y: -7.5,
      })),
      key: `sign:${sign}`,
      point,
      texts:
        icons.length > 0
          ? []
          : [
              {
                align: "center",
                color,
                font: `13px ${SKYFIELD_EMOJI_FONT}`,
                size: 13,
                text: emoji,
                x: 0,
                y: 5,
              },
            ],
    });
  }

  return marks;
}

/** The wheel's divisions, season names and Earth's apsides. */
export function listWheelLabels(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldKeyedMark[] {
  return [
    ...listDivisionLabels(scene, frame),
    ...listSeasonLabels(scene, frame),
    ...listApsisLabels(scene, frame),
  ];
}

/** Where each clickable label is drawn, so a pointer can hit it. */
export function measureSkyfieldLabels(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldLabelBox[] {
  const context = document.createElement("canvas").getContext("2d");

  if (context === null) {
    return [];
  }

  const scale = computeMarkScale(frame.zoom);
  const marks = [
    ...listSignLabels(scene, frame, {
      eclipticColor: "#ffffff",
      eclipticOpacity: 0,
    }),
    ...listWheelLabels(scene, frame),
  ];

  return marks.map((mark) => ({
    box: measureMark(context, mark, scale),
    key: mark.key,
  }));
}

// 🔏 Private Functions

/** One division's symbol beside its name, or its emoji before it. */
function createDivisionLabel(
  division: SkyfieldSkyFieldsFragment["wheelDivisions"][number],
  point: ScreenPoint,
  symbols: CalendarSymbols,
): SkyfieldKeyedMark {
  const { color, name, slug } = division;
  const emoji = SKYFIELD_WHEEL_EMOJIS[slug] ?? "";
  const icons = symbols === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];
  const glyphs = icons.length > 0;
  const start = -(icons.length * 13 + 3 + name.length * 6.2) / 2;

  return {
    alpha: 0.82,
    icons: icons.map(({ url }, index) => ({
      color,
      size: 13,
      url,
      x: start + index * 13,
      y: -6.5,
    })),
    key: `division:${slug}`,
    point,
    texts: [
      {
        align: glyphs ? "left" : "center",
        color,
        font: `600 11px ${glyphs ? SKYFIELD_LABEL_FONT : SKYFIELD_EMOJI_FONT}`,
        size: 11,
        text: glyphs ? name : `${emoji} ${name}`,
        x: glyphs ? start + icons.length * 13 + 3 : 0,
        y: 4,
      },
    ],
  };
}

/** One division's spoke and, over it, its name. */
function drawDivision(
  pen: SkyfieldPen,
  division: SkyfieldSkyFieldsFragment["wheelDivisions"][number],
  symbols: CalendarSymbols,
): void {
  const { color, kind, labelPoint, points } = division;
  const quarter = kind === "quarter";

  applyStroke(pen, {
    alpha: quarter ? 0.46 : 0.32,
    color,
    dash: quarter ? undefined : [4, 4],
    width: quarter ? 1.3 : 0.95,
  });
  strokeSkyCurve(pen, points);

  const point = projectSkyPoint(pen.frame, toSkyPoint(labelPoint));

  if (point !== undefined) {
    drawSkyfieldMark(pen, createDivisionLabel(division, point, symbols));
  }
}

/** The diamonds and names of perihelion and aphelion. */
function listApsisLabels(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldKeyedMark[] {
  return scene.sky.solarApsides.flatMap(({ color, name, point, slug }) => {
    const projected = projectSkyPoint(frame, toSkyPoint(point));

    return projected === undefined
      ? []
      : [
          {
            alpha: 0.85,
            diamond: color,
            icons: [],
            key: `apsis:${slug}`,
            point: projected,
            texts: [
              {
                align: "left" as const,
                color,
                font: `9.5px ${SKYFIELD_SYMBOL_FONT}`,
                size: 9.5,
                text: name,
                x: 7,
                y: 3,
              },
            ],
          },
        ];
  });
}

/** Each solstice, equinox and sabbat with its symbol. */
function listDivisionLabels(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldKeyedMark[] {
  return scene.sky.wheelDivisions.flatMap((division) => {
    const point = projectSkyPoint(frame, toSkyPoint(division.labelPoint));

    return point === undefined
      ? []
      : [createDivisionLabel(division, point, scene.symbols)];
  });
}

/** The season names on their inner ring, the active one brighter. */
function listSeasonLabels(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldKeyedMark[] {
  return scene.sky.seasonLabels.flatMap(
    ({ color, isActive, name, point, slug }) => {
      const projected = projectSkyPoint(frame, toSkyPoint(point));

      return projected === undefined
        ? []
        : [
            {
              alpha: isActive ? 0.9 : 0.58,
              icons: [],
              key: `season:${slug}`,
              point: projected,
              texts: [
                {
                  align: "center" as const,
                  color,
                  font: `600 10px ${SKYFIELD_SYMBOL_FONT}`,
                  letterSpacing: "0.8px",
                  size: 10,
                  text: name.toUpperCase(),
                  x: 0,
                  y: 3.5,
                },
              ],
            },
          ];
    },
  );
}

/** The box around a mark's icons, words and diamond, on the screen. */
function measureMark(
  context: CanvasRenderingContext2D,
  mark: SkyfieldMark,
  scale: number,
): SkyfieldBox {
  const boxes: SkyfieldBox[] = mark.icons.map(({ size, x, y }) => ({
    bottom: y + size,
    left: x,
    right: x + size,
    top: y,
  }));

  for (const text of mark.texts) {
    context.font = text.font;
    context.letterSpacing = text.letterSpacing ?? "0px";

    const { width } = context.measureText(text.text);
    const left = text.align === "center" ? text.x - width / 2 : text.x;

    boxes.push({
      bottom: text.y + text.size * 0.25,
      left,
      right: left + width,
      top: text.y - text.size * 0.85,
    });
  }

  if (mark.diamond !== undefined) {
    boxes.push({ bottom: 4, left: -4, right: 4, top: -4 });
  }

  return {
    bottom: mark.point.y + scale * Math.max(...boxes.map((box) => box.bottom)),
    left: mark.point.x + scale * Math.min(...boxes.map((box) => box.left)),
    right: mark.point.x + scale * Math.max(...boxes.map((box) => box.right)),
    top: mark.point.y + scale * Math.min(...boxes.map((box) => box.top)),
  };
}
