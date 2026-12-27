import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type {
  BandGroupsView,
  DayGroupsView,
} from "../../../../layout-calendar.types";
import type { PlacedGroupsView } from "../../../calendar-open-groups/calendar-open-groups.types";

// 🏷️ Types

/**
 * What gridViews gives.
 */
export interface UseGridViewsResult {
  /**
   * Where a span is among those counted, or -1.
   */
  findSpanIndex: (
    spans: readonly EventSpan[] | undefined,
    span: Readonly<EventSpan>,
  ) => number;
  /**
   * Whether the groups read counted every span wanted.
   */
  isCounted: (
    counted: readonly EventSpan[] | undefined,
    wanted: readonly EventSpan[],
  ) => boolean;
  /**
   * What a bar draws of the loaded groups.
   */
  toBandView: (view: Readonly<BandGroupsView>) => PlacedGroupsView;
  /**
   * What a day or month cell draws of the loaded groups.
   */
  toCellView: (
    period: string,
    view: Readonly<DayGroupsView>,
  ) => PlacedGroupsView;
}
