import type { GroupRun } from "../../../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type {
  EventGroupField,
  EventGroupLevel,
  GroupNodeOption,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Splits a grouping into runs and finds their nodes.
 */
export interface UseRunNodesResult {
  /**
   * The tags the levels of a run pick.
   */
  collectRunTags: (run: GroupRun) => string[];
  /**
   * The tags whose children a run groups by.
   */
  findRunNodes: (
    run: GroupRun,
    field: EventGroupField | undefined,
  ) => GroupNodeOption[];
  /**
   * The levels again, from runs.
   */
  flattenGroupRuns: (runs: readonly GroupRun[]) => EventGroupLevel[];
  /**
   * Gathers a grouping's consecutive levels of one field into runs, in order.
   */
  toGroupRuns: (grouping: readonly EventGroupLevel[]) => GroupRun[];
  /**
   * The grouping's level indexes each run covers, in the runs' order.
   */
  toRunLevels: (runs: readonly GroupRun[]) => number[][];
  // TODO: Declare what the hook returns.
}
