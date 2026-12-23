import { getDefaultLayout } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";

import { EVENT_CALENDAR_VIEWS } from "./use-layout-names.constants";

import type { GridLayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutNamesResult } from "./use-layout-names.types";
import type { CalendarView } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the layout to show when the link names none, and the event calendar's view for a grid layout.
 */
export function useLayoutNames(): UseLayoutNamesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getDefaultLayout, toEventCalendarView };
}

// 🔏 Private Functions

/**
 * The calendar's view for one of the app's; the table, timeline and metric layouts have none.
 */
function toEventCalendarView(view: GridLayoutName): CalendarView {
  return EVENT_CALENDAR_VIEWS[view];
}
