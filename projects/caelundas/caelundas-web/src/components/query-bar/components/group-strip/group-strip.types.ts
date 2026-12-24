// 🏷️ Types

import type { EventGroupLevelInput } from "../../../calendar-frame/events-api.types";

/**
 * The consecutive levels of one field, shown as one facet.
 */
export interface GroupRun {
  field: string;
  levels: EventGroupLevelInput[];
}
