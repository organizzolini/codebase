import type {
  EventGroupKeyFieldsFragment,
  EventGroupLevelInput,
} from "../../../graphql/generated/operations";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { LoadedGroup } from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * The groups the cells draw, and what opens them on every day.
 */
export interface CalendarGroupsValue {
  /**
   * Colors an event of an open group as the loaded ones are; they stay uncolored when absent.
   */
  colorOf: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * The ids of the open groups, shared with the link.
   */
  expanded: ReadonlySet<string>;
  /**
   * The tag roots and derived fields the grouping names, which name the groups the loaded events fall in.
   */
  fields: readonly EventGroupField[];
  /**
   * The groups' colors by tag id; none when colors are off.
   */
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The levels the groups nest by.
   */
  grouping: readonly EventGroupLevelInput[];
  /**
   * The top level with the levels loaded beneath it; none before the first read, or without a grouping.
   */
  groups: null | readonly LoadedGroup[];
  /**
   * Opens the groups, on top of those that are open or of the set given.
   */
  open: (ids: readonly string[], base?: ReadonlySet<string>) => void;
  /**
   * Opens a closed group, or closes an open one.
   */
  toggle: (id: string) => void;
}

/**
 * What a day's groups are drawn with.
 */
export interface DayGroupsView extends Pick<
  CalendarGroupsValue,
  "colorOf" | "expanded"
> {
  /**
   * The ids of the events a week or month band draws, which the day's groups leave out.
   */
  banded: ReadonlySet<string>;
  /**
   * The groups' colors by tag id; none when colors are off.
   */
  colors: ReadonlyMap<string, string> | undefined;
  timeZone: string;
}

/**
 * A level's events in one group, and its key.
 */
export interface KeyedBucket {
  events: CalendarEventRecord[];
  key: EventGroupKeyFieldsFragment | null;
}

/**
 * What groups loaded events by their keys: grouping, fields, colors.
 */
export interface KeyedGroupsView extends Pick<
  CalendarGroupsValue,
  "colorOf" | "fields" | "grouping"
> {
  colors: ReadonlyMap<string, string> | undefined;
}

/**
 * A group, or the root, whose events a level splits.
 */
export interface KeyedParent {
  children: EventGroupNode[];
  events: readonly CalendarEventRecord[];
  id: string;
  key: null | string;
  label?: string;
  tagPath?: null | string;
}

/**
 * A scale's layout: the vendored calendar's class names, page-or-content scrolling.
 */
export interface LayoutCalendarGeometry {
  classNames: Record<string, string>;
  contentClassName: string | undefined;
  scrollMode: "contained" | "page";
}
