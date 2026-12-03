import type { CalendarNavigation } from "../../components/calendar-controls/calendar-navigation-group/calendar-navigation-group.types";
import type {
  LayoutName,
  TimelineScale,
} from "../use-layout-params/layout-names.types";

// 🏷️ Types

/**
 * The layout on screen and its anchor day.
 */
export interface UseCalendarNavigationProperties {
  agendaDays?: number | undefined;
  anchor: Date;
  layout: LayoutName;
  scale?: TimelineScale | undefined;
  timeZone: string;
}

/**
 * The toolbar's navigation, and where the layouts report theirs.
 */
export interface UseCalendarNavigationResult {
  /**
   * Handed each layout's own navigation, which only a child of it can read.
   */
  handleNavigationChange: (reported: CalendarNavigation) => void;
  navigation: CalendarNavigation;
}
