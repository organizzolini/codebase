import {
  computeStrokeScale,
  scaleStroke,
  shapeCurves,
} from "../../skyfield-canvas.utilities";

import type { SkyfieldStyle } from "../../skyfield-canvas.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldShape } from "./use-skyfield-shapes.types";

// 🌎 Public Functions

/** The constellation figures, the hovered one brighter. */
export function shapeFigures(
  { figures, frame }: SkyfieldView,
  style: SkyfieldStyle,
  highlight: string | undefined,
): SkyfieldShape[] {
  if (!style.lines) {
    return [];
  }

  const scale = computeStrokeScale(frame, style);
  const plain = {
    alpha: style.lineOpacity,
    cap: "round",
    color: style.lineColor,
    join: "round",
    width: style.lineWidth,
  } as const;
  const hovered = /^constellation:(.+)$/u.exec(highlight ?? "")?.[1];

  return [
    ...shapeCurves(
      figures.filter(({ row }) => row.designation !== hovered),
      scaleStroke(plain, scale),
    ),
    ...shapeCurves(
      figures.filter(({ row }) => row.designation === hovered),
      scaleStroke({ ...plain, alpha: 0.95, width: 2.2 }, scale),
    ),
  ];
}

/**
 * The boundary circle, the ecliptic, the shared constellation borders and the
 * ticks or pie meridians between signs.
 */
export function shapeGround(
  view: SkyfieldView,
  style: SkyfieldStyle,
): SkyfieldShape[] {
  const scale = computeStrokeScale(view.frame, style);
  const shapes: SkyfieldShape[] = [];
  const ecliptic = {
    alpha: style.eclipticOpacity,
    cap: "round",
    color: style.eclipticColor,
    dash: [6, 4],
    width: style.eclipticWidth,
  } as const;
  const edge = view.mapEdgeRadius;

  if (style.mapBoundary && edge !== undefined) {
    shapes.push({
      arcs: [{ ...view.frame.pole, radius: edge }],
      kind: "path",
      stroke: scaleStroke(
        { ...ecliptic, alpha: Math.max(style.eclipticOpacity, 0.25) },
        scale,
      ),
    });
  }

  if (style.ecliptic) {
    shapes.push(...shapeCurves(view.ecliptic, scaleStroke(ecliptic, scale)));
  }

  if (style.boundaries) {
    shapes.push(
      ...shapeCurves(
        view.borders,
        scaleStroke(
          {
            alpha: style.boundaryOpacity,
            cap: "round",
            color: style.boundaryColor,
            dash: [2, 4],
            join: "round",
            width: style.boundaryWidth,
          },
          scale,
        ),
      ),
    );
  }

  const opacity = style.signPie
    ? Math.max(style.eclipticOpacity * 1.8, 0.28)
    : Math.max(style.eclipticOpacity * 3, 0.6);

  shapes.push(
    ...shapeCurves(
      view.signBoundaries,
      scaleStroke(
        {
          alpha: Math.min(1, opacity),
          cap: "round",
          color: style.eclipticColor,
          dash: style.signPie ? [4, 6] : undefined,
          width: style.signPie
            ? Math.max(style.eclipticWidth, 1)
            : Math.max(style.eclipticWidth * 1.4, 1.4),
        },
        scale,
      ),
    ),
  );

  return shapes;
}

// 🔏 Private Functions
