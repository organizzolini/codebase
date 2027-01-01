import type { SortingFacetInput } from "../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  FacetsGrouping,
  ValuedAttribute,
} from "../../../../../calendar-frame/events-api.types";
import type { UseLayoutOpenResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarGroupsValue } from "../../layout-calendar.types";

// 🏷️ Types

/**
 * A facet's events in one group, and its key.
 */
export interface KeyedBucket {
  events: CalendarEventRecord[];
  key: KeyedGroupMeta | null;
}

/**
 * Client group key metadata: label and rank.
 */
export interface KeyedGroupMeta {
  key: string;
  label: string;
  rank: string;
}

/**
 * What groups loaded events by their keys: grouping, fields, colors.
 */
export interface KeyedGroupsView {
  /**
   * Colors an event as the loaded ones are; they stay uncolored when absent.
   */
  colorOf: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * The groups' colors by attribute id; none when colors are off.
   */
  colors: ReadonlyMap<string, string> | undefined;
  /**
   * The attribute fields and derived fields the grouping names.
   */
  fields: readonly EventGroupField[];
  /**
   * The facets the groups nest by.
   */
  grouping: FacetsGrouping;
  /**
   * How the link orders the groups; by name when absent.
   */
  sort?: readonly SortingFacetInput[] | undefined;
}

/**
 * A group, or the root, whose events a facet splits.
 */
export interface KeyedParent {
  children: EventGroupNode[];
  /**
   * What its groups with no color of their own take.
   */
  color?: string | undefined;
  events: readonly CalendarEventRecord[];
  id: string;
  key: null | string;
}

/**
 * What the cells' shared state is made from: groups, open ids, attributes.
 */
export interface UseLayoutCalendarGroupsProperties {
  /** Colors an event of an open group as the loaded ones are. */
  colorOf: CalendarGroupsValue["colorOf"];
  dispatch: UseLayoutOpenResult["dispatch"];
  expanded: CalendarGroupsValue["expanded"];
  failed: CalendarGroupsValue["failed"];
  groupColors: CalendarGroupsValue["groupColors"];
  grouping: CalendarGroupsValue["grouping"];
  groups: CalendarGroupsValue["groups"];
  icons: CalendarGroupsValue["icons"];
  spans: CalendarGroupsValue["spans"];
  valuedAttributes: readonly ValuedAttribute[];
}

/**
 * What the groups hook gives: what the cells share.
 */
export interface UseLayoutCalendarGroupsResult {
  value: CalendarGroupsValue;
}
