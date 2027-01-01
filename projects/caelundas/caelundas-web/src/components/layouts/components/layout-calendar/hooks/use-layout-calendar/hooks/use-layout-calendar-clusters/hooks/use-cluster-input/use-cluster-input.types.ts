import type {
  CalendarEventRecord,
  FacetsGrouping,
  LoadedGroup,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { AttributeIndex } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarGroupReference } from "../../../../../../../../hooks/use-pill/calendar-groups.types";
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
  attributes?: AttributeIndex | undefined;
  /**
   * Whether the layout draws hours; if not, no long event is marked.
   */
  enabled: boolean;
  events: readonly CalendarEventRecord[];
  firstDay: string;
  grouping: FacetsGrouping;
  /**
   * The group tree's first facet, whose order picks an event's group; none before it is read.
   */
  groups: null | readonly Pick<LoadedGroup, "key">[];
  lastDay: string;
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
   * The first group of the first facet an event falls in, from its own keys.
   */
  groupOf: (event: CalendarEventRecord) => CalendarGroupReference;
}
