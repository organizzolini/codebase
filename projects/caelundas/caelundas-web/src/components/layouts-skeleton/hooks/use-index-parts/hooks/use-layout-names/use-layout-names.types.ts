import type {
  GridLayoutName,
  LayoutName,
  LayoutPick,
  TimelineScale,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { CalendarView } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a layout name tells a component.
 */
export interface UseLayoutNamesResult {
  /**
   * The layout to show when the link names none, by the viewport's width.
   */
  getDefaultLayout: (isWide: boolean) => LayoutName;
  /**
   * What a row of the Layout menu shows.
   */
  readLayoutOption: (slug: string) => LayoutPick;
  /**
   * The event calendar's view for one of the app's grid layouts.
   */
  toEventCalendarView: (view: GridLayoutName) => CalendarView;
  /**
   * The row of the Layout menu ticked for a layout.
   */
  toLayoutOptionSlug: (layout: LayoutName, scale: TimelineScale) => string;
}
