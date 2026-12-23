import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldStyle } from "../../skyfield-canvas.types";
import type {
  SkyfieldLabelBox,
  SkyfieldShape,
} from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";

// 🏷️ Types

/** What the sky's labels are made from. */
export interface UseSkyfieldLabelsProperties {
  style: SkyfieldStyle;
  symbols: CalendarSymbols;
  view: SkyfieldView;
}

/** The sign and wheel marks, with their label boxes. */
export interface UseSkyfieldLabelsResult {
  /** Where each clickable label is drawn, so a pointer can hit it. */
  labels: readonly SkyfieldLabelBox[];
  labelShapes: readonly SkyfieldShape[];
}
