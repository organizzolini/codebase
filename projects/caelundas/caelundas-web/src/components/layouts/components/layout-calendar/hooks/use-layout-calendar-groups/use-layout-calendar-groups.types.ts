import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { UseLayoutOpenResult } from "../../../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type { CalendarGroupsValue } from "../../layout-calendar.types";

// 🏷️ Types

/**
 * What the cells' shared state is made from: groups, open ids, facets.
 */
export interface UseLayoutCalendarGroupsProperties {
  /** Colors an event of an open group as the loaded ones are. */
  colorOf: CalendarGroupsValue["colorOf"];
  dispatch: UseLayoutOpenResult["dispatch"];
  expanded: CalendarGroupsValue["expanded"];
  facets: readonly FacetFieldsFragment[];
  groupColors: CalendarGroupsValue["groupColors"];
  grouping: CalendarGroupsValue["grouping"];
  groups: CalendarGroupsValue["groups"];
}

/**
 * What the groups hook gives: what the cells share.
 */
export interface UseLayoutCalendarGroupsResult {
  value: CalendarGroupsValue;
}
