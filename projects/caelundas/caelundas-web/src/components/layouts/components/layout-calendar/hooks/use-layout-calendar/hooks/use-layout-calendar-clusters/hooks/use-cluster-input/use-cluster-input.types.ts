import type {
  CalendarEventRecord,
  EventGroupLevelInput,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { TagIndex } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { CalendarGroupReference } from "../../../../../../../../hooks/use-pill/calendar-groups.types";
import type { CalendarGroupsValue } from "../../../../../../layout-calendar.types";
import type { UseWeekEdgesResult } from "../../../use-week-edges/use-week-edges.types";

// 🏷️ Types

/**
 * The events, their days, and the grouping and tree of groups.
 */
export interface UseClusterInputOptions {
  /**
   * Adds the blocks that mark where a long event starts and ends.
   */
  addEdgeBlocks: UseWeekEdgesResult["addEdgeBlocks"];
  /**
   * Whether the layout merges at all; if not, nothing is added or grouped.
   */
  enabled: boolean;
  events: readonly CalendarEventRecord[];
  firstDay: string;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The group tree's first level, whose order picks an event's group; none before it is read.
   */
  groups: CalendarGroupsValue["groups"];
  lastDay: string;
  tags?: TagIndex | undefined;
  timeZone: string;
}

/**
 * The events to draw, and their groups.
 */
export interface UseClusterInputResult {
  /**
   * The events drawn whole, and the edge blocks.
   */
  all: readonly CalendarEventRecord[];
  /**
   * The ends of long events, and the events they stand for.
   */
  edges: ReturnType<UseWeekEdgesResult["addEdgeBlocks"]>;
  /**
   * The first group of the first level an event falls in, from its own keys.
   */
  groupOf: (event: CalendarEventRecord) => CalendarGroupReference;
}
