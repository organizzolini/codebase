import type { SkyfieldOptions } from "../../../../../../hooks/use-skyfield/use-skyfield.types";
import type { UseSkyfieldMarksResult } from "../../../use-skyfield-marks/use-skyfield-marks.types";
import type { SkyfieldView } from "../../../use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldShape } from "../../use-skyfield-shapes.types";

// 🏷️ Types

/**
 * What the grid's lines are stroked with.
 */
export type GridTools = Pick<
  UseSkyfieldMarksResult,
  "computeStrokeScale" | "scaleStroke" | "shapeCurves"
>;

/**
 * What useSkyfieldGrid returns.
 */
export interface UseSkyfieldGridResult {
  /**
   * The constellation figures.
   */
  shapeFigures: (
    view: SkyfieldView,
    options: SkyfieldOptions,
    highlight: string | undefined,
  ) => SkyfieldShape[];
  /**
   * The ground's lines.
   */
  shapeGround: (
    view: SkyfieldView,
    options: SkyfieldOptions,
  ) => SkyfieldShape[];
}
