import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { UseFacetMenuResult } from "../../../../../../../layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-facet-menu/use-facet-menu.types";
import type { UseGroupLevelsResult } from "../../../../../../hooks/use-group-levels/use-group-levels.types";
import type { GroupRun } from "../../../../group-strip.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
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
   * The folding a facet's buttons do over the table's groups.
   */
  getCollapseHandlers: UseGroupLevelsResult["getCollapseHandlers"];
  /**
   * The symbol leading a run's facet.
   */
  iconGroupRun: (
    run: GroupRun,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * The name a run's facet shows.
   */
  labelGroupRun: (run: GroupRun, fields: readonly EventGroupField[]) => string;
  /**
   * The names of the facets the strip draws.
   */
  listGroupFacetNames: (
    facets: Readonly<{
      fields: readonly EventGroupField[];
      isDefaultGrouping: boolean;
      runs: readonly GroupRun[];
    }>,
  ) => string[];
  /**
   * The list with the item at an index moved a step.
   */
  moveListItem: UseFacetMenuResult["moveListItem"];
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
