import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupRun } from "../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { UseChipMenuResult } from "../../controls/use-chip-menu/use-chip-menu.types";
import type { UseGroupLevelsResult } from "../use-group-strip/hooks/use-group-levels/use-group-levels.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the Group strip says of its runs of levels.
 */
export interface UseGroupStripRunsResult {
  /**
   * The levels again, from runs.
   */
  flattenGroupRuns: (runs: readonly GroupRun[]) => EventGroupLevelInput[];
  /**
   * The folding a chip's buttons do over the table's groups.
   */
  getCollapseHandlers: UseGroupLevelsResult["getCollapseHandlers"];
  /**
   * The symbol leading a run's chip.
   */
  iconGroupRun: (
    run: GroupRun,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * The name a run's chip shows.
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
    }>,
  ) => string[];
  /**
   * The list with the item at an index moved a step.
   */
  moveListItem: UseChipMenuResult["moveListItem"];
  /**
   * A run's whole name for its tooltip.
   */
  pathGroupRun: (run: GroupRun, fields: readonly EventGroupField[]) => string;
  /**
   * Gathers a grouping's consecutive levels of one field into runs.
   */
  toGroupRuns: (grouping: readonly EventGroupLevelInput[]) => GroupRun[];
  /**
   * The values the levels tick.
   */
  toGroupValue: UseGroupLevelsResult["toGroupValue"];
  /**
   * The grouping's level indexes each run covers.
   */
  toRunLevels: (runs: readonly GroupRun[]) => number[][];
}
