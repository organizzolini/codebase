import type { EventsDataset } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { CreateDatePicker } from "../../../../../layouts/components/calendar-toolbar/hooks/use-toolbar-filters/use-toolbar-filters.types";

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
