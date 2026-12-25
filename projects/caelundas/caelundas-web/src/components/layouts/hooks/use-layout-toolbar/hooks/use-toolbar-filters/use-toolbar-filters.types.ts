import type {
  LayoutName,
  TimelineScale,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type {
  DatePickerBinding,
  DateRangeNavigation,
  DateRangeValue,
  FilterDateRange,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Builds the toolbar's date picker; none without a range handler.
 */
export type CreateDatePicker = (
  context: Readonly<{
    anchor: Date;
    lastDay?: string | undefined;
    layout: LayoutName;
    onRangeChange?: ((range: DateRangeValue) => void) | undefined;
    scale: TimelineScale;
    timeZone: string;
  }>,
) => DatePickerBinding | undefined;

/**
 * The period on screen and the filters to draw.
 */
export interface UseToolbarFiltersProperties {
  anchor: Date;
  createDatePicker: CreateDatePicker;
  filters?: ((date: FilterDateRange) => ReactNode) | undefined;
  lastDay?: string | undefined;
  layout: LayoutName;
  navigation: DateRangeNavigation;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  scale: TimelineScale;
  timeZone: string;
}

/**
 * What toolbar filters gives.
 */
export interface UseToolbarFiltersResult {
  /**
   * The filters drawn with the date range, none without any.
   */
  toolbarFilters: ReactNode;
}
