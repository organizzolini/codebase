import type { CreateDatePicker } from "../../../../components/layouts/hooks/use-calendar-toolbar-filters/use-calendar-toolbar-filters.types";
import type { EventsDataset } from "../../../../components/query-bar/components/query-data/components/data-loader/calendar-records.types";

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
   * The class names of the layout under the toolbar: a phone's fills the viewport less a strip.
   */
  getLayoutClassName: (compact: boolean) => string;
  /**
   * The zone the calendar renders times in: the one the data's.
   */
  readTimeZone: (dataset: EventsDataset | null) => string;
}
