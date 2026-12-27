import type {
  SkyfieldPath,
  SkyfieldStroke,
} from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldCurve,
  SkyfieldFrame,
} from "../use-skyfield-view/use-skyfield-view.types";

// 🏷️ Types

/**
 * What useSkyfieldMarks returns.
 */
export interface UseSkyfieldMarksResult {
  /**
   * How upright marks scale with zoom.
   */
  computeMarkScale: (zoom: number) => number;
  /**
   * How line widths scale.
   */
  computeStrokeScale: (frame: SkyfieldFrame) => number;
  /**
   * The icon files drawn for symbols.
   */
  resolveSkyfieldIconFiles: (
    symbols: string,
    ownFile?: string,
  ) => readonly { file: string; url: string }[];
  /**
   * A stroke with width and dash scaled.
   */
  scaleStroke: (stroke: SkyfieldStroke, scale: number) => SkyfieldStroke;
  /**
   * A path for each curve on canvas.
   */
  shapeCurves: (
    curves: readonly SkyfieldCurve<unknown>[],
    stroke: SkyfieldStroke,
  ) => SkyfieldPath[];
  /**
   * Splits leading symbols from a name.
   */
  splitEventLabelSymbols: (text: string) => { label: string; symbols: string };
}
