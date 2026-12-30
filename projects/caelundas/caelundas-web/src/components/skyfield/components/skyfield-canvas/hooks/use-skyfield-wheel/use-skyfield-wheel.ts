import { useMemo } from "react";

import {
  SKYFIELD_EMOJI_FONT,
  SKYFIELD_LABEL_FONT,
} from "../../skyfield-canvas.constants";
import { useSkyfieldMarks } from "../use-skyfield-marks/use-skyfield-marks";

import {
  SKYFIELD_PORTION_SYMBOLS,
  SKYFIELD_SIGN_EMOJIS,
  SKYFIELD_SYMBOL_FONT,
  SKYFIELD_WHEEL_EMOJIS,
} from "./skyfield-wheel.constants";

import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldOptions } from "../../../../hooks/use-skyfield/use-skyfield.types";
import type {
  SkyfieldMark,
  SkyfieldShape,
} from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldMarked,
  SkyfieldView,
} from "../use-skyfield-view/use-skyfield-view.types";
import type {
  UseSkyfieldWheelProperties,
  UseSkyfieldWheelResult,
  WheelBrush,
} from "./use-skyfield-wheel.types";

// 🧩 Hook

/**
 * The sign glyphs and the wheel of the year, apart from the rest so a hover
 * neither redraws nor moves a label.
 */
export function useSkyfieldWheel(
  properties: Readonly<UseSkyfieldWheelProperties>,
): UseSkyfieldWheelResult {
  const { options, symbols, view } = properties;

  // 🪝 Hooks
  const {
    computeMarkScale,
    computeStrokeScale,
    resolveSkyfieldIconFiles,
    scaleStroke,
    shapeCurves,
  } = useSkyfieldMarks();
  const wheelShapes = useMemo(() => {
    const brush = {
      computeMarkScale,
      computeStrokeScale,
      resolveSkyfieldIconFiles,
      scaleStroke,
      shapeCurves,
    };

    return [
      ...signMarks(view, options, { brush, symbols }),
      ...shapeSpokes(view, { brush, symbols }),
      ...seasonMarks(view, computeMarkScale),
      ...shapeApsides(view, brush),
    ];
  }, [
    computeMarkScale,
    computeStrokeScale,
    options,
    resolveSkyfieldIconFiles,
    scaleStroke,
    shapeCurves,
    symbols,
    view,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { wheelShapes };
}

// 🔏 Private Functions

/** One division's symbol beside its name, or its emoji before it. */
function createDivisionMark(
  { point, row }: SkyfieldMarked<SkyfieldView["divisionLabels"][number]["row"]>,
  {
    resolveSkyfieldIconFiles,
    scale,
    symbols,
  }: Readonly<{
    resolveSkyfieldIconFiles: WheelBrush["resolveSkyfieldIconFiles"];
    scale: number;
    symbols: CalendarSymbols;
  }>,
): SkyfieldMark {
  const { color, name, slug } = row;
  const emoji = SKYFIELD_WHEEL_EMOJIS[slug] ?? "";
  const icons = symbols === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];
  const glyphs = icons.length > 0;
  const start = -(icons.length * 13 + 3 + name.length * 6.2) / 2;

  const marks: SkyfieldMark["icons"][number][] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, { url }] of icons.entries()) {
    marks.push({ color, size: 13, url, x: start + index * 13, y: -6.5 });
  }

  return {
    alpha: 0.82,
    icons: marks,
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

/** The season names on their inner ring, the active one brighter. */
function seasonMarks(
  { frame, seasonLabels }: SkyfieldView,
  computeMarkScale: WheelBrush["computeMarkScale"],
): SkyfieldMark[] {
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

/** The hexadecans, then Earth's apsides, each a name beside a diamond. */
function shapeApsides(
  view: SkyfieldView,
  brush: Readonly<WheelBrush>,
): SkyfieldShape[] {
  const { scaleStroke, shapeCurves } = brush;
  const scale = brush.computeMarkScale(view.frame.zoom);
  const shapes: SkyfieldShape[] = shapeCurves(
    view.hexadecans,
    scaleStroke(
      { alpha: 0.28, color: "#fde68a", dash: [2, 3], width: 0.8 },
      brush.computeStrokeScale(view.frame),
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

/** The ticks, the season's arc, then each spoke under its name. */
function shapeSpokes(
  view: SkyfieldView,
  {
    brush,
    symbols,
  }: Readonly<{ brush: Readonly<WheelBrush>; symbols: CalendarSymbols }>,
): SkyfieldShape[] {
  const { scaleStroke, shapeCurves } = brush;
  const strokeScale = brush.computeStrokeScale(view.frame);
  const scale = brush.computeMarkScale(view.frame.zoom);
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
      shapes.push(
        createDivisionMark(label, {
          resolveSkyfieldIconFiles: brush.resolveSkyfieldIconFiles,
          scale,
          symbols,
        }),
      );
    }
  }

  return shapes;
}

/** The zodiac signs' glyphs beside their boundaries, then those of the decans and halves asked for. */
function signMarks(
  { frame, signLabels, signPortionLabels }: SkyfieldView,
  { eclipticColor: color, eclipticOpacity }: SkyfieldOptions,
  {
    brush,
    symbols,
  }: Readonly<{ brush: Readonly<WheelBrush>; symbols: CalendarSymbols }>,
): SkyfieldMark[] {
  const alpha = Math.min(1, Math.max(eclipticOpacity * 3, 0.72));
  const scale = brush.computeMarkScale(frame.zoom);
  const marks: SkyfieldMark[] = [];
  const labels = [
    ...signLabels.map(({ point, row }) => ({
      emoji: SKYFIELD_SIGN_EMOJIS[row.sign],
      file: undefined,
      key: `sign:${row.sign}`,
      point,
    })),
    // No key: a portion is nothing the view can center on.
    ...signPortionLabels.map(({ point, row }) => ({
      ...SKYFIELD_PORTION_SYMBOLS[row.portion],
      key: undefined,
      point,
    })),
  ];

  for (const { emoji, file, key, point } of labels) {
    if (emoji === undefined) {
      continue;
    }

    const icons =
      symbols === "glyphs" ? brush.resolveSkyfieldIconFiles(emoji, file) : [];

    marks.push({
      alpha,
      icons: icons.map(({ url }, index) => ({
        color,
        size: 15,
        url,
        x: -7.5 + index * 15,
        y: -7.5,
      })),
      key,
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
