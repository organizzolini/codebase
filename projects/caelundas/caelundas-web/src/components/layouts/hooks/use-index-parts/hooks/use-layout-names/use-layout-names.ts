import type {
  GridLayoutName,
  LayoutName,
} from "../../../use-layout-parameters/layout-names.types";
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
 * The layout to show when the link names none: the table, which reads at a
 * phone's width, or the whole month on anything wider.
 */
function getDefaultLayout(isWide: boolean): LayoutName {
  return isWide ? "month" : "table";
}

/**
 * The calendar's view for one of the app's; the table, timeline and metric layouts have none.
 */
function toEventCalendarView(view: GridLayoutName): CalendarView {
  return view;
}
