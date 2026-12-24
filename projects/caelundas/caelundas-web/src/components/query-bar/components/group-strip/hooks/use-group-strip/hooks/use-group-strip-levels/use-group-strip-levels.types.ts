import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { UseFacetMenuResult } from "../../../../../../hooks/use-facet-menu/use-facet-menu.types";
import type { UseGroupLevelsResult } from "../../../../../../hooks/use-group-levels/use-group-levels.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the Group strip says of its levels.
 */
export interface UseGroupStripLevelsResult {
  /**
   * The folding a facet's buttons do over the table's groups.
   */
  getCollapseHandlers: UseGroupLevelsResult["getCollapseHandlers"];
  /**
   * The symbol leading a level's facet.
   */
  iconStripLevel: (
    level: EventGroupLevelInput,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * The name a level's facet shows.
   */
  labelStripLevel: (
    level: EventGroupLevelInput,
    fields: readonly EventGroupField[],
  ) => string;
  /**
   * The names of the facets the strip draws.
   */
  listGroupFacetNames: (
    facets: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevelInput[];
    }>,
  ) => string[];
  /**
   * The list with the item at an index moved a step.
   */
  moveListItem: UseFacetMenuResult["moveListItem"];
  /**
   * A level's whole name for its tooltip.
   */
  pathStripLevel: (
    level: EventGroupLevelInput,
    fields: readonly EventGroupField[],
  ) => string;
  /**
   * The values the levels tick.
   */
  toGroupValue: UseGroupLevelsResult["toGroupValue"];
}
