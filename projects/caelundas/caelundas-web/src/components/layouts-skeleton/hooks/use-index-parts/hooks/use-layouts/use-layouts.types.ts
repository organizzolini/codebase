import type { CreateDatePicker } from "../../../../../layouts/hooks/use-layout-toolbar/hooks/use-toolbar-filters/use-toolbar-filters.types";

// 🏷️ Types

/**
 * What the layouts dispatcher gives.
 */
export interface UseLayoutsResult {
  /**
   * What the toolbar's date picker needs: the days shown now.
   */
  createDatePicker: CreateDatePicker;
  /**
   * The layout's class names, narrower on a phone.
   */
  getLayoutClassName: (isPageScrolling: boolean) => string;
}
