import type {
  SkyfieldPath,
  SkyfieldStroke,
} from "./hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldCurve,
  SkyfieldFrame,
} from "./hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldStyle } from "./skyfield-canvas.types";

// 🌎 Public Functions

/** Upright marks grow with the zoom only past the bounds of their size. */
export function computeMarkScale(zoom: number): number {
  return zoom * Math.min(2.4, Math.max(0.45, 1 / zoom));
}

/** Multiplies line widths: the tuning view shrinks them with the sky. */
export function computeStrokeScale(
  { zoom }: SkyfieldFrame,
  { mapBoundary, tuning }: SkyfieldStyle,
): number {
  return tuning && !mapBoundary ? zoom : 1;
}

/** A stroke with its width and dash scaled. */
export function scaleStroke(
  stroke: SkyfieldStroke,
  scale: number,
): SkyfieldStroke {
  return {
    ...stroke,
    dash: stroke.dash?.map((dash) => dash * scale),
    width: stroke.width * scale,
  };
}

/** A path for each curve that meets the canvas, each stroked on its own. */
export function shapeCurves(
  curves: readonly SkyfieldCurve<unknown>[],
  stroke: SkyfieldStroke,
): SkyfieldPath[] {
  const paths: SkyfieldPath[] = [];

  for (const { runs, visible } of curves) {
    if (visible) {
      paths.push({ kind: "path", runs, stroke });
    }
  }

  return paths;
}

// 🔏 Private Functions
