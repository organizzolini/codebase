import { TAG_FIELD_PREFIX } from "../../../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";

import type { EventGroupLevelInput } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { UseEventGroupFieldsResult } from "./use-event-group-fields.types";

// 🧩 Hook

/**
 * Gives the groupings the fields yield beyond the loader's: one level per tag root.
 */
export function useEventGroupFields(): UseEventGroupFieldsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getRootGrouping };
}

// 🔏 Private Functions

/**
 * Every tag root as a level of its own, in order: what the Group menu ticks while the link names none.
 */
function getRootGrouping(
  fields: readonly EventGroupField[],
): readonly EventGroupLevelInput[] {
  const grouping: EventGroupLevelInput[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const field of fields) {
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      grouping.push({ field: field.id });
    }
  }

  return grouping;
}
