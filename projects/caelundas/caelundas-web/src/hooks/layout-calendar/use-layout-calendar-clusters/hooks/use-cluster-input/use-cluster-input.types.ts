import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarGroupReference } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseWeekEdgesResult } from "../../../use-week-edges/use-week-edges.types";

// 🏷️ Types

/**
 * The events, their days and their grouping.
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
  fields: readonly EventGroupField[];
  firstDay: string;
  grouping: readonly EventGroupLevelInput[];
  groupOrder?: null | readonly GroupOrder[] | undefined;
  lastDay: string;
  timeZone: string;
}

/**
 * The events with edge blocks, and their groups.
 */
export interface UseClusterInputResult {
  /**
   * The events and the edge blocks together.
   */
  all: readonly CalendarEventRecord[];
  /**
   * The ends of long events, and the events they stand for.
   */
  edges: ReturnType<UseWeekEdgesResult["addEdgeBlocks"]>;
  /**
   * The groups of the first level an event falls in.
   */
  groupsOf: (event: CalendarEventRecord) => readonly CalendarGroupReference[];
}
