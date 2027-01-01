import { isPagedLayout } from "../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { TOP_FACET } from "../../components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.constants";
import { DAY_LENGTH } from "../../components/index-calendar/hooks/use-calendar-days/calendar-days.constants";

import type { PageData } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { CalendarData } from "../../components/index-calendar/calendar-loader.types";
import type { UseLoadedReadResult } from "./use-loaded-read.types";

// 🧩 Hook

/**
 * Says what a load read for the layout shown: its groups, metrics, page and total.
 */
export function useLoadedRead(): UseLoadedReadResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findLoadedFor, findPagePlace, findTotal, isLoadedFor };
}

// 🔏 Private Functions

/**
 * The groups and metrics a load read for the layout shown; a load for another layout has none to give.
 */
function findLoadedFor(
  loaded: Readonly<Pick<CalendarData, "groups" | "layout" | "metrics">>,
  layout: LayoutName,
): Pick<CalendarData, "groups" | "metrics"> {
  return loaded.layout === layout
    ? { groups: loaded.groups, metrics: loaded.metrics }
    : { groups: null, metrics: null };
}

/**
 * Where the table stands among its pages: its events' page, or its top facet's when it is grouped and the load was for it.
 */
function findPagePlace(
  loaded: Readonly<Pick<CalendarData, "groups" | "layout" | "page">>,
  layout: LayoutName,
): null | PageData {
  if (loaded.page !== null) {
    return loaded.page;
  }

  // A load that was for another layout holds that layout's groups, which are not the page the table stands on.
  return isPagedLayout(layout) && loaded.layout === layout
    ? (loaded.groups?.store.facets.get(TOP_FACET)?.page ?? null)
    : null;
}

/**
 * How many results the layout draws: its top facet's groups, else its events; none for a load that was for another layout.
 */
function findTotal(
  loaded: Readonly<Pick<CalendarData, "events" | "groups" | "layout" | "page">>,
  layout: LayoutName,
): number | undefined {
  if (loaded.layout !== layout) return undefined;

  const page = loaded.page ?? loaded.groups?.store.facets.get(TOP_FACET)?.page;

  return page?.total ?? loaded.events.length;
}

/**
 * Whether the load was for the layout and day shown, not for the link before, whose answer stays up meanwhile.
 */
function isLoadedFor(
  loaded: Readonly<Pick<CalendarData, "anchor" | "layout">>,
  layout: LayoutName,
  anchor: Date,
): boolean {
  return (
    loaded.layout === layout &&
    loaded.anchor.toISOString().slice(0, DAY_LENGTH) ===
      anchor.toISOString().slice(0, DAY_LENGTH)
  );
}
