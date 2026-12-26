import type { ToolbarNavigation } from "../../../../../../../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";

// 🏷️ Types

/**
 * The year on screen, and where a step goes.
 */
export interface UseYearNavigationProperties {
  anchor: Date;
  onDateChange: (date: Date) => void;
}

/**
 * The year's own navigation, which the event calendar has none of.
 */
export interface UseYearNavigationResult {
  navigation: ToolbarNavigation;
}
