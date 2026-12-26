import { useCallback } from "react";

import { useSkyfieldMarks } from "../../../use-skyfield-marks/use-skyfield-marks";

import type { SkyfieldOptions } from "../../../../../../hooks/use-skyfield/use-skyfield.types";
import type { SkyfieldView } from "../../../use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldShape } from "../../use-skyfield-shapes.types";
import type {
  GridTools,
  UseSkyfieldGridResult,
} from "./use-skyfield-grid.types";

// 🧩 Hook

/**
 * Builds the ground lines and the constellation figures.
 */
export function useSkyfieldGrid(): UseSkyfieldGridResult {
  // 🪝 Hooks
  const { computeStrokeScale, scaleStroke, shapeCurves } = useSkyfieldMarks();

  // 🏗 Setup

  // 💪 Handlers
  const shapeFigures = useCallback(
    (
      view: SkyfieldView,
      options: SkyfieldOptions,
      highlight: string | undefined,
    ): SkyfieldShape[] =>
      figureShapes(view, options, {
        computeStrokeScale,
        highlight,
        scaleStroke,
        shapeCurves,
      }),
    [computeStrokeScale, scaleStroke, shapeCurves],
  );
  const shapeGround = useCallback(
    (view: SkyfieldView, options: SkyfieldOptions): SkyfieldShape[] =>
      groundShapes(view, options, {
        computeStrokeScale,
        scaleStroke,
        shapeCurves,
      }),
    [computeStrokeScale, scaleStroke, shapeCurves],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    shapeFigures,
    shapeGround,
  };
}

// 🔏 Private Functions

/** The constellation figures, the hovered one brighter. */
function figureShapes(
  { figures, frame }: SkyfieldView,
  options: SkyfieldOptions,
  {
    computeStrokeScale,
    highlight,
    scaleStroke,
    shapeCurves,
  }: Readonly<GridTools & { highlight: string | undefined }>,
): SkyfieldShape[] {
  if (!options.lines) {
    return [];
  }

  const scale = computeStrokeScale(frame);
  const plain = {
    alpha: options.lineOpacity,
    cap: "round",
    color: options.lineColor,
    join: "round",
    width: options.lineWidth,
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
function groundShapes(
  view: SkyfieldView,
  options: SkyfieldOptions,
  { computeStrokeScale, scaleStroke, shapeCurves }: Readonly<GridTools>,
): SkyfieldShape[] {
  const scale = computeStrokeScale(view.frame);
  const shapes: SkyfieldShape[] = [];
  const ecliptic = {
    alpha: options.eclipticOpacity,
    cap: "round",
    color: options.eclipticColor,
    dash: [6, 4],
    width: options.eclipticWidth,
  } as const;
  const edge = view.mapEdgeRadius;

  if (options.interactive && edge !== undefined) {
    shapes.push({
      arcs: [{ ...view.frame.pole, radius: edge }],
      kind: "path",
      stroke: scaleStroke(
        { ...ecliptic, alpha: Math.max(options.eclipticOpacity, 0.25) },
        scale,
      ),
    });
  }

  if (options.ecliptic) {
    shapes.push(...shapeCurves(view.ecliptic, scaleStroke(ecliptic, scale)));
  }

  if (options.boundaries) {
    shapes.push(
      ...shapeCurves(
        view.borders,
        scaleStroke(
          {
            alpha: options.boundaryOpacity,
            cap: "round",
            color: options.boundaryColor,
            dash: [2, 4],
            join: "round",
            width: options.boundaryWidth,
          },
          scale,
        ),
      ),
    );
  }

  const opacity = options.signPie
    ? Math.max(options.eclipticOpacity * 1.8, 0.28)
    : Math.max(options.eclipticOpacity * 3, 0.6);

  shapes.push(
    ...shapeCurves(
      view.signBoundaries,
      scaleStroke(
        {
          alpha: Math.min(1, opacity),
          cap: "round",
          color: options.eclipticColor,
          dash: options.signPie ? [4, 6] : undefined,
          width: options.signPie
            ? Math.max(options.eclipticWidth, 1)
            : Math.max(options.eclipticWidth * 1.4, 1.4),
        },
        scale,
      ),
    ),
  );

  return shapes;
}
