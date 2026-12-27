import type {
  GridLayoutName,
  LayoutName,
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
   * Reads a value as a layout, or nothing.
   */
  parseLayoutName: (value: unknown) => LayoutName | undefined;
  /**
   * The event calendar's view for one of the app's grid layouts.
   */
  toEventCalendarView: (view: GridLayoutName) => CalendarView;
}
