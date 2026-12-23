import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldStyle } from "../../skyfield-canvas.types";
import type { SkyfieldShape } from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";

// 🏷️ Types

/** What the sky's labels are made from. */
export interface UseSkyfieldLabelsProperties {
  style: SkyfieldStyle;
  symbols: CalendarSymbols;
  view: SkyfieldView;
}

/** The sign and wheel marks. */
export interface UseSkyfieldLabelsResult {
  labelShapes: readonly SkyfieldShape[];
}
