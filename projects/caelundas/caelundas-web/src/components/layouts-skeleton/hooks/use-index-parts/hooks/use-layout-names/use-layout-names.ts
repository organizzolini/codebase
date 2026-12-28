import { layoutNameSchema } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import { getDefaultLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";

import { EVENT_CALENDAR_VIEWS } from "./use-layout-names.constants";

import type {
  GridLayoutName,
  LayoutName,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutNamesResult } from "./use-layout-names.types";
import type { CalendarView } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the layout a value names, the one to show when the link names none, and the event calendar's view for a grid layout.
 */
export function useLayoutNames(): UseLayoutNamesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getDefaultLayout, parseLayoutName, toEventCalendarView };
}

// 🔏 Private Functions

/**
 * Reads a value as a layout, or nothing.
 */
function parseLayoutName(value: unknown): LayoutName | undefined {
  return layoutNameSchema.safeParse(value).data;
}

/**
 * The calendar's view for one of the app's; the table, timeline and metric layouts have none.
 */
function toEventCalendarView(view: GridLayoutName): CalendarView {
  return EVENT_CALENDAR_VIEWS[view];
}
