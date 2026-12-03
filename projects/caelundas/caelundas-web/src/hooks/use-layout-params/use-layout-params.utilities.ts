import { parseCalendarSymbols } from "../../components/calendar-events/event-glyphs/calendar-symbols.utilities";
import {
  parseAllDayMode,
  toAllDaySearch,
} from "../../components/layouts/week/components/calendar-all-day/calendar-all-day.utilities";

import { parseLayoutName, parseTimelineScale } from "./layout-names.utilities";
import {
  agendaDaysSchema,
  calendarDateSchema,
} from "./use-layout-params.constants";

import type { LayoutParameters as LayoutParameters } from "./use-layout-params.types";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * Reads the layout's parameters; a value that does not parse falls back to its default, so a stale link still opens.
 */
export function readLayoutParameters(
  search: Readonly<Record<string, unknown>>,
): LayoutParameters {
  return {
    layout: parseLayoutName(search["layout"]),
    "layout.ad": toAllDaySearch(
      parseAllDayMode(search["layout.ad"]) ?? "grouped",
    ),
    "layout.colors":
      search["layout.colors"] === false || search["layout.colors"] === "false"
        ? false
        : undefined,
    "layout.compare":
      search["layout.compare"] === true || search["layout.compare"] === "true"
        ? true
        : undefined,
    "layout.date": calendarDateSchema.safeParse(search["layout.date"]).data,
    "layout.days": agendaDaysSchema.safeParse(search["layout.days"]).data,
    "layout.scale": parseTimelineScale(search["layout.scale"]),
    "layout.symbols": parseCalendarSymbols(search["layout.symbols"]),
  };
}
