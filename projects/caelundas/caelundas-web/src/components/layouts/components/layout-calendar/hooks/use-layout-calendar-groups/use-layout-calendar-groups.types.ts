import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  EventGroupLevelInput,
} from "../../../../../calendar-frame/events-api.types";
import type { UseLayoutOpenResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { CalendarGroupsValue } from "../../layout-calendar.types";

// 🏷️ Types

/**
 * A level's events in one group, and its key.
 */
export interface KeyedBucket {
  events: CalendarEventRecord[];
  key: KeyedGroupMeta | null;
}

/**
 * Client group key metadata: label, tag paths, and rank.
 */
export interface KeyedGroupMeta {
  key: string;
  label: string;
  path: null | string;
  paths: readonly string[];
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
   * The groups' colors by tag id; none when colors are off.
   */
  colors: ReadonlyMap<string, string> | undefined;
  /**
   * The tag roots and derived fields the grouping names.
   */
  fields: readonly EventGroupField[];
  /**
   * The levels the groups nest by.
   */
  grouping: readonly EventGroupLevelInput[];
}

/**
 * A group, or the root, whose events a level splits.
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
  tagPath?: null | string;
}

/**
 * What the cells' shared state is made from: groups, open ids, facets.
 */
export interface UseLayoutCalendarGroupsProperties {
  /** Colors an event of an open group as the loaded ones are. */
  colorOf: CalendarGroupsValue["colorOf"];
  dispatch: UseLayoutOpenResult["dispatch"];
  expanded: CalendarGroupsValue["expanded"];
  facets: readonly FacetFieldsFragment[];
  failed: CalendarGroupsValue["failed"];
  groupColors: CalendarGroupsValue["groupColors"];
  grouping: CalendarGroupsValue["grouping"];
  groups: CalendarGroupsValue["groups"];
  spans: CalendarGroupsValue["spans"];
}

/**
 * What the groups hook gives: what the cells share.
 */
export interface UseLayoutCalendarGroupsResult {
  value: CalendarGroupsValue;
}
