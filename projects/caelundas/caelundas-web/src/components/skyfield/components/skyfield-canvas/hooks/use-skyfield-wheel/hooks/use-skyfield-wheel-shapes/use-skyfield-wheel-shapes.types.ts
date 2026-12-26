import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldOptions } from "../../../../../../hooks/use-skyfield/use-skyfield.types";
import type { UseSkyfieldMarksResult } from "../../../use-skyfield-marks/use-skyfield-marks.types";
import type {
  SkyfieldMark,
  SkyfieldShape,
} from "../../../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../../../use-skyfield-view/use-skyfield-view.types";

// 🏷️ Types

/**
 * What useSkyfieldWheelShapes returns.
 */
export interface UseSkyfieldWheelShapesResult {
  /**
   * The hexadecans and apsides.
   */
  shapeHexadecansAndApsides: (view: SkyfieldView) => SkyfieldShape[];
  /**
   * The season names.
   */
  shapeSeasons: (view: SkyfieldView) => SkyfieldMark[];
  /**
   * The sign glyphs.
   */
  shapeSignLabels: (
    view: SkyfieldView,
    options: SkyfieldOptions,
    symbols: CalendarSymbols,
  ) => SkyfieldMark[];
  /**
   * The ticks, arc and spokes.
   */
  shapeTicksArcAndSpokes: (
    view: SkyfieldView,
    symbols: CalendarSymbols,
  ) => SkyfieldShape[];
}

/**
 * What the wheel's shapes are built with.
 */
export type WheelTools = Pick<
  UseSkyfieldMarksResult,
  | "computeMarkScale"
  | "computeStrokeScale"
  | "resolveSkyfieldIconFiles"
  | "scaleStroke"
  | "shapeCurves"
>;
