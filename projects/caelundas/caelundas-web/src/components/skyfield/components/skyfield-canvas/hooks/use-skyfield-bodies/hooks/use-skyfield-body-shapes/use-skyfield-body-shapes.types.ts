import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldAlmanacSnapshot } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldMarksResult } from "../../../use-skyfield-marks/use-skyfield-marks.types";
import type { SkyfieldShape } from "../../../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../../../use-skyfield-view/use-skyfield-view.types";
import type { UseSkyfieldRingsResult } from "../use-skyfield-rings/use-skyfield-rings.types";

// 🏷️ Types

/**
 * What body shapes are built with.
 */
export type BodyTools = Pick<
  UseSkyfieldMarksResult,
  | "computeMarkScale"
  | "computeStrokeScale"
  | "resolveSkyfieldIconFiles"
  | "scaleStroke"
  | "splitEventLabelSymbols"
> &
  Pick<
    UseSkyfieldRingsResult,
    "computeShapesReach" | "shapeEvent" | "shapeOutline"
  >;

/**
 * What useSkyfieldBodyShapes returns.
 */
export interface UseSkyfieldBodyShapesResult {
  /**
   * Each body with its rings and label.
   */
  shapeBodies: (
    view: SkyfieldView,
    almanac: SkyfieldAlmanacSnapshot | undefined,
    symbols: CalendarSymbols,
  ) => SkyfieldShape[];
  /**
   * The aspect and eclipse lines.
   */
  shapeChords: (
    view: SkyfieldView,
    context: Readonly<{
      highlight: string | undefined;
      symbols: CalendarSymbols;
    }>,
  ) => SkyfieldShape[];
}
