import type {
  LayoutName,
  TimelineScale,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { DateRangeNavigation } from "@codebase/presentation";

// 🏷️ Types

/**
 * The layout on screen and its anchor day.
 */
export interface UseToolbarNavigationProperties {
  anchor: Date;
  lastDay?: string | undefined;
  layout: LayoutName;
  scale?: TimelineScale | undefined;
  timeZone: string;
}

/**
 * The toolbar's navigation, and where the layouts report theirs.
 */
export interface UseToolbarNavigationResult {
  /**
   * Handed each layout's own navigation, which only a child of it can read.
   */
  handleNavigationChange: (reported: DateRangeNavigation) => void;
  navigation: DateRangeNavigation;
}
