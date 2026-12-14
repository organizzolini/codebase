import type { CalendarGroupsValue } from "../../../components/layouts/layout-calendar/layout-calendar.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { UseTableOpenResult } from "../../query/use-group-query/hooks/use-table-open/use-table-open.types";

// 🏷️ Types

/**
 * What the cells share is made from: the groups read, the open groups with how to change them, and the facets that name the fields.
 */
export interface UseLayoutCalendarGroupsProperties {
  /** Colors an event of an open group as the loaded ones are. */
  colorOf: CalendarGroupsValue["colorOf"];
  dispatch: UseTableOpenResult["dispatch"];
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
