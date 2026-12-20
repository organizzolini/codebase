import type {
  LayoutName,
  TimelineScale,
} from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * Moves the layout and titles its period: calendar or timeline.
 */
export interface ToolbarNavigation {
  /**
   * Whether the days the layout shows include today.
   */
  isToday?: boolean;
  next: () => void;
  prev: () => void;
  title: string;
  today: () => void;
}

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
  handleNavigationChange: (reported: ToolbarNavigation) => void;
  navigation: ToolbarNavigation;
}
