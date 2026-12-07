import { parseCalendarSymbols } from "../../../components/events/event-glyphs/calendar-symbols.utilities";
import {
  parseAllDayMode,
  toAllDaySearch,
} from "../../../components/layouts/week/components/calendar-all-day/calendar-all-day.utilities";

import { parseLayoutName, parseTimelineScale } from "./layout-names.utilities";
import { calendarDateSchema } from "./use-layout-parameters.constants";

import type { LayoutParameters } from "./use-layout-parameters.types";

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
    "layout.end": calendarDateSchema.safeParse(search["layout.end"]).data,
    "layout.scale": parseTimelineScale(search["layout.scale"]),
    "layout.symbols": parseCalendarSymbols(search["layout.symbols"]),
  };
}

// 🔏 Private Functions
