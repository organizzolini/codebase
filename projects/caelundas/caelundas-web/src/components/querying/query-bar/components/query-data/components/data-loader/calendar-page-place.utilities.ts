import { TOP_LEVEL } from "../../../../../../../hooks/query-data/use-group-levels/use-group-levels.constants";

import type { LayoutName } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { PageData } from "../data-api/events-api.types";
import type { CalendarData } from "./calendar-loader.types";

// 🌎 Public Functions

/**
 * The groups and metrics a load read for the layout shown; a load for another layout has none to give.
 */
export function findLoadedFor(
  loaded: Readonly<Pick<CalendarData, "groups" | "layout" | "metrics">>,
  layout: LayoutName,
): Pick<CalendarData, "groups" | "metrics"> {
  return loaded.layout === layout
    ? { groups: loaded.groups, metrics: loaded.metrics }
    : { groups: null, metrics: null };
}

/**
 * Where the table stands among its pages: its events' page, or its top level's when it is grouped and the load was for it.
 */
export function findPagePlace(
  loaded: Readonly<Pick<CalendarData, "groups" | "layout" | "page">>,
  layout: LayoutName,
): null | PageData {
  if (loaded.page !== null) {
    return loaded.page;
  }

  // A load that was for another layout holds that layout's groups, which are not the page the table stands on.
  return layout === "table" && loaded.layout === layout
    ? (loaded.groups?.store.levels.get(TOP_LEVEL)?.page ?? null)
    : null;
}

// 🔏 Private Functions
