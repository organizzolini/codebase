import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { GroupRun } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Gathers a grouping into runs of chips and labels them.
 */
export interface UseStripRunsResult {
  /**
   * The levels again, from runs.
   */
  flattenGroupRuns: (runs: readonly GroupRun[]) => EventGroupLevel[];
  /**
   * The symbol leading a run's chip.
   */
  iconGroupRun: (
    run: GroupRun,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * The name a run's chip shows: its tags' name or count.
   */
  labelGroupRun: (run: GroupRun, fields: readonly EventGroupField[]) => string;
  /**
   * The names of the chips the strip draws.
   */
  listGroupChipNames: (
    chips: Readonly<{
      fields: readonly EventGroupField[];
      isDefaultGrouping: boolean;
      runs: readonly GroupRun[];
      view: CalendarViewName;
    }>,
  ) => string[];
  /**
   * A run's whole name for its tooltip: its field's label.
   */
  pathGroupRun: (run: GroupRun, fields: readonly EventGroupField[]) => string;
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
