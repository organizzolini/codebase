import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldAlmanacSnapshot } from "../../../../hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldMarksResult } from "../use-skyfield-marks/use-skyfield-marks.types";
import type { SkyfieldShape } from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";
import type { UseSkyfieldRingsResult } from "./hooks/use-skyfield-rings/use-skyfield-rings.types";

// 🏷️ Types

/**
 * What body shapes are built with.
 */
export type BodyBrush = Pick<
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

/** A badge's symbol and words. */
export interface SkyfieldBadge {
  color: string;
  /** The icon file drawn in place of the symbols. */
  file?: string | undefined;
  /** Height of the icons above the point. */
  iconY: number;
  symbols: string;
  text: string;
  /** Height of the words' baseline. */
  textY: number;
}

/** What the bodies and the lines between them are made from. */
export interface UseSkyfieldBodiesProperties {
  almanac: SkyfieldAlmanacSnapshot | undefined;
  highlight: string | undefined;
  symbols: CalendarSymbols;
  view: SkyfieldView;
}

/** Aspects, eclipses and bodies to paint, bottom first. */
export interface UseSkyfieldBodiesResult {
  bodyShapes: readonly SkyfieldShape[];
}
