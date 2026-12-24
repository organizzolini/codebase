import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldAlmanacSnapshot } from "../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldShape } from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";

// 🏷️ Types

/** A badge's symbol and words. */
export interface SkyfieldBadge {
  color: string;
  /** Height of the icons above the point. */
  iconY: number;
  /** The aspect's name, which tells apart what shares a symbol. */
  name?: string | undefined;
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
