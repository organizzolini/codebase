// 🏷️ Types

import type { EventGroupLevelInput } from "../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { CascaderNode } from "@codebase/presentation";

/**
 * The consecutive levels of one field, shown as one facet.
 */
export interface GroupRun {
  field: string;
  levels: EventGroupLevelInput[];
}

/**
 * One tag's row in a menu, with its depth beneath the root.
 */
export interface TagItemRow {
  depth: number;
  id: string;
  node: CascaderNode;
}
