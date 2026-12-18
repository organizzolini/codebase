import type { DateRangeValue } from "../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { FilterDateRange } from "../../../query-bar/components/filter-strip/filter-strip.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ToolbarNavigation } from "./hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { UseToolbarStickyResult } from "./hooks/use-toolbar-sticky/use-toolbar-sticky.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Layout period and filter controls handed to the toolbar hook.
 */
export interface UseLayoutToolbarProperties {
  anchor: Date;
  compact?: boolean;
  filters?: ((date: FilterDateRange) => ReactNode) | undefined;
  lastDay?: string | undefined;
  layout?: LayoutName;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  scale?: TimelineScale;
  timeZone: string;
}

/**
 * Toolbar filters, sticky styles, layout class name, and navigation callback.
 */
export interface UseLayoutToolbarResult {
  handleNavigationChange: (reported: ToolbarNavigation) => void;
  layoutClassName: string;
  sticky: UseToolbarStickyResult;
  toolbarFilters: ReactNode;
}
