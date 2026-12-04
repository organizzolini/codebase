import { ALL_TAGS_FIELD } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";

import type { EventGrouping } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🌎 Public Functions

/**
 * Whether the grouping is the default: every tag root at its first level.
 */
export function isDefaultGrouping(grouping: EventGrouping): boolean {
  const [first] = grouping;

  return first?.field === ALL_TAGS_FIELD && first.depth === undefined;
}

// 🔏 Private Functions
