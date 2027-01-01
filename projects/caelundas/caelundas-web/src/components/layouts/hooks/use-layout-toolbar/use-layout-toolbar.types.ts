import type {
  LayoutName,
  TimelineScale,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type {
  DateRangeNavigation,
  DateRangeValue,
  FilterDateRange,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Layout period and filter controls handed to the toolbar hook.
 */
export interface UseLayoutToolbarProperties {
  anchor: Date;
  compact?: boolean;
  filters?: ((date: FilterDateRange) => ReactNode) | undefined;
  filtersBelow?: boolean;
  lastDay?: string | undefined;
  layout?: LayoutName;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  scale?: TimelineScale;
  timeZone: string;
}

/**
 * Toolbar filters, layout class name, and navigation callback.
 */
export interface UseLayoutToolbarResult {
  handleNavigationChange: (reported: DateRangeNavigation) => void;
  /** Whether the page scrolls behind a floating query bar. */
  isPageScrolling: boolean;
  layoutClassName: string;
  toolbarFilters: ReactNode;
}
