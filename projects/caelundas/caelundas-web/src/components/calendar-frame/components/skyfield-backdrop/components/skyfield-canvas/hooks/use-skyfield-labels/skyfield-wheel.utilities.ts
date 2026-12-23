import { resolveSkyfieldIconFiles } from "../../../../hooks/use-skyfield-camera/skyfield-symbols.utilities";
import {
  SKYFIELD_EMOJI_FONT,
  SKYFIELD_LABEL_FONT,
  SKYFIELD_SIGN_EMOJIS,
  SKYFIELD_WHEEL_EMOJIS,
} from "../../../../hooks/use-skyfield-camera/use-skyfield-camera.constants";
import {
  computeMarkScale,
  computeStrokeScale,
  scaleStroke,
  shapeCurves,
} from "../../skyfield-canvas.utilities";

import { MEASURE, SKYFIELD_SYMBOL_FONT } from "./skyfield-wheel.constants";

import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldStyle } from "../../skyfield-canvas.types";
import type {
  SkyfieldBox,
  SkyfieldLabelBox,
  SkyfieldMark,
  SkyfieldShape,
} from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldMarked,
  SkyfieldView,
} from "../use-skyfield-view/use-skyfield-view.types";

// 🌎 Public Functions

/** The box around each clickable mark, on screen. */
export function measureLabels(
  shapes: readonly SkyfieldShape[],
): SkyfieldLabelBox[] {
  // One for every call: each new index measures the labels.
  const context = (MEASURE.context ??= document
    .createElement("canvas")
    .getContext("2d"));
  const labels: SkyfieldLabelBox[] = [];

  for (const shape of shapes) {
    if (context && shape.kind === "mark" && shape.key !== undefined) {
      labels.push({ box: measureMark(context, shape), key: shape.key });
    }
  }

  return labels;
}

/** The hexadecans, then Earth's apsides, each a name beside a diamond. */
export function shapeApsides(
  view: SkyfieldView,
  style: SkyfieldStyle,
): SkyfieldShape[] {
  const scale = computeMarkScale(view.frame.zoom);
  const shapes: SkyfieldShape[] = shapeCurves(
    view.hexadecans,
    scaleStroke(
      { alpha: 0.28, color: "#fde68a", dash: [2, 3], width: 0.8 },
      computeStrokeScale(view.frame, style),
    ),
  );

  for (const { point, row } of view.apsides) {
    shapes.push(
      {
        closed: true,
        fill: { alpha: 0.85, color: row.color },
        kind: "path",
        origin: point,
        runs: [
          [
            { x: 0, y: -4 },
            { x: 4, y: 0 },
            { x: 0, y: 4 },
            { x: -4, y: 0 },
          ],
        ],
        scale,
      },
      {
        alpha: 0.85,
        icons: [],
        key: `apsis:${row.slug}`,
        kind: "mark",
        point,
        reach: 4,
        scale,
        texts: [
          {
            align: "left",
            color: row.color,
            font: `9.5px ${SKYFIELD_SYMBOL_FONT}`,
            size: 9.5,
            text: row.name,
            x: 7,
            y: 3,
          },
        ],
      },
    );
  }

  return shapes;
}

/** The season names on their inner ring, the active one brighter. */
export function shapeSeasons({
  frame,
  seasonLabels,
}: SkyfieldView): SkyfieldMark[] {
  const scale = computeMarkScale(frame.zoom);
  const marks: SkyfieldMark[] = [];

  for (const { point, row } of seasonLabels) {
    marks.push({
      alpha: row.isActive ? 0.9 : 0.58,
      icons: [],
      key: `season:${row.slug}`,
      kind: "mark",
      point,
      scale,
      texts: [
        {
          align: "center",
          color: row.color,
          font: `600 10px ${SKYFIELD_SYMBOL_FONT}`,
          letterSpacing: "0.8px",
          size: 10,
          text: row.name.toUpperCase(),
          x: 0,
          y: 3.5,
        },
      ],
    });
  }

  return marks;
}

/** The zodiac signs' glyphs beside their boundaries. */
export function shapeSignLabels(
  { frame, signLabels }: SkyfieldView,
  { eclipticColor: color, eclipticOpacity }: SkyfieldStyle,
  symbols: CalendarSymbols,
): SkyfieldMark[] {
  const alpha = Math.min(1, Math.max(eclipticOpacity * 3, 0.72));
  const scale = computeMarkScale(frame.zoom);
  const marks: SkyfieldMark[] = [];

  for (const { point, row } of signLabels) {
    const emoji = SKYFIELD_SIGN_EMOJIS[row.sign];

    if (emoji === undefined) {
      continue;
    }

    const icons = symbols === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];

    marks.push({
      alpha,
      icons: icons.map(({ url }, index) => ({
        color,
        size: 15,
        url,
        x: -7.5 + index * 15,
        y: -7.5,
      })),
      key: `sign:${row.sign}`,
      kind: "mark",
      point,
      scale,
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

/** The ticks, the season's arc, then each spoke under its name. */
export function shapeSpokes(
  view: SkyfieldView,
  style: SkyfieldStyle,
  symbols: CalendarSymbols,
): SkyfieldShape[] {
  const strokeScale = computeStrokeScale(view.frame, style);
  const scale = computeMarkScale(view.frame.zoom);
  const shapes: SkyfieldShape[] = shapeCurves(
    view.subdivisions,
    scaleStroke(
      { alpha: 0.22, color: "#ffffff", dash: [2, 2], width: 0.7 },
      strokeScale,
    ),
  );

  for (const arc of view.seasonArc) {
    const stroke = { alpha: 0.45, color: arc.row.color, width: 4 };

    shapes.push(...shapeCurves([arc], scaleStroke(stroke, strokeScale)));
  }

  const names = new Map(view.divisionLabels.map((label) => [label.row, label]));

  for (const spoke of view.spokes) {
    const quarter = spoke.row.kind === "quarter";
    const label = names.get(spoke.row);
    const stroke = {
      alpha: quarter ? 0.46 : 0.32,
      color: spoke.row.color,
      dash: quarter ? undefined : [4, 4],
      width: quarter ? 1.3 : 0.95,
    };

    shapes.push(...shapeCurves([spoke], scaleStroke(stroke, strokeScale)));

    if (label !== undefined) {
      shapes.push(createDivisionMark(label, scale, symbols));
    }
  }

  return shapes;
}

// 🔏 Private Functions

/** One division's symbol beside its name, or its emoji before it. */
function createDivisionMark(
  { point, row }: SkyfieldMarked<SkyfieldView["divisionLabels"][number]["row"]>,
  scale: number,
  symbols: CalendarSymbols,
): SkyfieldMark {
  const { color, name, slug } = row;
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
    kind: "mark",
    point,
    scale,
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

/** The box around a mark's icons, words and shape, on the screen. */
function measureMark(
  context: CanvasRenderingContext2D,
  { icons, point, reach = 0, scale, texts }: SkyfieldMark,
): SkyfieldBox {
  // Loops, not callbacks: the pointer's call stack is at the depth limit.
  const horizontals: number[] = [];
  const verticals: number[] = [];

  for (const { size, x, y } of icons) {
    horizontals.push(x, x + size);
    verticals.push(y, y + size);
  }

  for (const text of texts) {
    context.font = text.font;
    context.letterSpacing = text.letterSpacing ?? "0px";

    const { width } = context.measureText(text.text);
    const left = text.align === "center" ? text.x - width / 2 : text.x;

    horizontals.push(left, left + width);
    verticals.push(text.y - text.size * 0.85, text.y + text.size * 0.25);
  }

  if (reach > 0) {
    horizontals.push(-reach, reach);
    verticals.push(-reach, reach);
  }

  return {
    bottom: point.y + scale * Math.max(...verticals),
    left: point.x + scale * Math.min(...horizontals),
    right: point.x + scale * Math.max(...horizontals),
    top: point.y + scale * Math.min(...verticals),
  };
}
