import {
  NO_GROUP_ID,
  NO_GROUP_LABEL,
  TAG_PATH_SEPARATOR,
} from "../../../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.constants";
import { ALL_TAGS_FIELD } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { useEventGroupLabels } from "../../../../group-strip/use-event-group-labels/use-event-group-labels";

import type { CalendarGroupReference } from "../../../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupKeyFieldsFragment } from "../../../../../graphql/generated/operations";
import type { UseGroupOfResult } from "./use-group-of.types";

// 🧩 Hook

/**
 * Gives the group of functions.
 */
export function useGroupOf(): UseGroupOfResult {
  // 🪝 Hooks
  const { formatDerivedKey } = useEventGroupLabels();

  // 🏗 Setup

  // 💪 Handlers
  // 🏗 Setup

  // 💪 Handlers
  /**
   * Names the group an event falls under; each falls under one, so a cell's counts add up.
   */
  function createGroupOf(
    grouping: EventGrouping,
    roots?: ReadonlyMap<string, number>,
    level = 0,
  ): (event: CalendarEventRecord) => CalendarGroupReference {
    const first = grouping[level];
    // Read here rather than by isDefaultGrouping, which would add a frame to every stack beneath.
    const isDefault =
      first?.field === ALL_TAGS_FIELD && first.depth === undefined;
    const picksTags = !isDefault && first?.tags !== undefined;

    return (event) => {
      const key = getPrimaryKey(event, { isDefault, level, picksTags, roots });

      return key === undefined
        ? { id: NO_GROUP_ID, key: null, label: NO_GROUP_LABEL }
        : {
            id: key.key,
            key: key.key,
            label:
              key.label ??
              (key.path === null && first !== undefined
                ? formatDerivedKey(first.field, key.key)
                : key.key),
          };
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { createGroupOf };
}

// 🔏 Private Functions

/**
 * The key of the deepest picked tag, first by path, so an event files under its own tag.
 */
function findDeepestKey(
  keys: readonly EventGroupKeyFieldsFragment[],
): EventGroupKeyFieldsFragment | undefined {
  let deepest: EventGroupKeyFieldsFragment | undefined;
  let most = -1;

  for (const key of keys) {
    const names = (key.path ?? "").split(TAG_PATH_SEPARATOR).length;

    if (names > most) {
      deepest = key;
      most = names;
    }
  }

  return deepest;
}

/**
 * The key an event is grouped under: by default that of its first root in order, a default root before any other.
 */
function getPrimaryKey(
  event: CalendarEventRecord,
  options: Readonly<{
    isDefault: boolean;
    level: number;
    picksTags?: boolean;
    roots: ReadonlyMap<string, number> | undefined;
  }>,
): EventGroupKeyFieldsFragment | undefined {
  const { isDefault, level, picksTags, roots } = options;
  const keys = event.groups[level] ?? [];
  let best: EventGroupKeyFieldsFragment | undefined;
  let bestOrder = Number.POSITIVE_INFINITY;

  for (const key of isDefault && roots !== undefined ? keys : []) {
    const order = getRootPlace(key, roots);

    if (order < bestOrder) {
      best = key;
      bestOrder = order;
    }
  }

  if (picksTags === true) {
    return findDeepestKey(keys);
  }

  return best ?? keys[0];
}

/**
 * A key's root's place in the order of roots, past every root when it has none.
 */
function getRootPlace(
  key: EventGroupKeyFieldsFragment | undefined,
  roots: ReadonlyMap<string, number> | undefined,
): number {
  // The root is the path's first name; a key with no path has its label.
  const root = `${key?.path ?? key?.label}`
    .split(TAG_PATH_SEPARATOR, 1)
    .join("");

  return roots?.get(root) ?? Number.POSITIVE_INFINITY;
}
