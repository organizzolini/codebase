import type { SkyfieldOptions } from "../../../../../../hooks/use-skyfield/use-skyfield.types";
import type { UseSkyfieldProjectionResult } from "../../../use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type { SkyfieldView } from "../../../use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldShape } from "../../use-skyfield-shapes.types";

// 🏷️ Types

/**
 * What tells which stars show.
 */
export type StarTools = Pick<UseSkyfieldProjectionResult, "isOnCanvas">;

/**
 * What useSkyfieldStars returns.
 */
export interface UseSkyfieldStarsResult {
  /**
   * The stars and their glows.
   */
  shapeStars: (view: SkyfieldView, options: SkyfieldOptions) => SkyfieldShape[];
}
