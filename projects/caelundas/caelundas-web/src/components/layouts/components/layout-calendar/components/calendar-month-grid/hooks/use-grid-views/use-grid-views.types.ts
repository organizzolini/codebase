import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type {
  DayGroupsView,
  SpanGroupsView,
} from "../../../../layout-calendar.types";
import type { PlacedGroupsView } from "../../../calendar-open-groups/calendar-open-groups.types";

// 🏷️ Types

/**
 * What gridViews gives.
 */
export interface UseGridViewsResult {
  /**
   * Whether the groups read counted every span wanted.
   */
  isCounted: (
    counted: readonly EventSpan[] | undefined,
    wanted: readonly EventSpan[],
  ) => boolean;
  /**
   * What a day or month cell draws of the loaded groups.
   */
  toCellView: (
    period: string,
    view: Readonly<DayGroupsView>,
  ) => PlacedGroupsView;
  /**
   * What a bar, or an all-day column, draws of the loaded groups.
   */
  toSpanView: (view: Readonly<SpanGroupsView>) => PlacedGroupsView;
}
