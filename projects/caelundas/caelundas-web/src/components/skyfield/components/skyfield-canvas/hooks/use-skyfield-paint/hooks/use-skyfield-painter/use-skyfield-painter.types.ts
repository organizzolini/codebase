import type { SkyfieldShape } from "../../../use-skyfield-shapes/use-skyfield-shapes.types";
import type { UseSkyfieldProjectionResult } from "../../../use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type { SkyfieldFrame } from "../../../use-skyfield-view/use-skyfield-view.types";
import type { UseSkyfieldIconsResult } from "../use-skyfield-icons/use-skyfield-icons.types";

// 🏷️ Types

/**
 * What a mark is painted with.
 */
export type PaintTools = Pick<
  UseSkyfieldIconsResult,
  "loadSkyfieldIcon" | "tintSkyfieldIcon"
> &
  Pick<UseSkyfieldProjectionResult, "isOnCanvas">;

/**
 * What useSkyfieldPainter returns.
 */
export interface UseSkyfieldPainterResult {
  /**
   * Sizes a canvas and draws the shapes.
   */
  paintSkyfieldCanvas: (
    canvas: HTMLCanvasElement,
    shapes: readonly SkyfieldShape[],
    frame: SkyfieldFrame,
  ) => void;
}
