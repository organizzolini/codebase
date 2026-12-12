import { useCallback } from "react";

import { ALL_TAGS_FIELD } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import {
  NO_GROUP_ID,
  NO_GROUP_LABEL,
  TAG_PATH_SEPARATOR,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";
import { useEventGroupLabels } from "../../../../group-strip/use-event-group-labels/use-event-group-labels";

import type { CalendarGroupReference } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  EventGroupKeyFieldsFragment,
  EventGroupLevelInput,
} from "../../../../../graphql/generated/operations";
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
  /**
   * The key of the deepest picked tag, first by path, so an event files under its own tag.
   */
  const findDeepestKey = useCallback(
    (
      keys: readonly EventGroupKeyFieldsFragment[] | undefined,
    ): EventGroupKeyFieldsFragment | undefined => {
      let deepest: EventGroupKeyFieldsFragment | undefined;
      let most = -1;

      for (const key of keys ?? []) {
        const names = (key.path ?? "").split(TAG_PATH_SEPARATOR).length;

        if (names > most) {
          deepest = key;
          most = names;
        }
      }

      return deepest;
    },
    [],
  );

  /**
   * A key's root's place in the order of roots, past every root when it has none.
   */
  const getRootPlace = useCallback(
    (
      key: EventGroupKeyFieldsFragment | undefined,
      roots: ReadonlyMap<string, number> | undefined,
    ): number => {
      const root = `${key?.path ?? key?.label}`
        .split(TAG_PATH_SEPARATOR, 1)
        .join("");

      return roots?.get(root) ?? Number.POSITIVE_INFINITY;
    },
    [],
  );

  /**
   * The key an event is grouped under: by default that of its first root in order, a default root before any other.
   */
  const getPrimaryKey = useCallback(
    (
      event: CalendarEventRecord,
      options: Readonly<{
        level: number;
        roots: ReadonlyMap<string, number> | undefined;
      }>,
    ): EventGroupKeyFieldsFragment | undefined => {
      const { level, roots } = options;
      const keys = event.groups[level] ?? [];
      let best: EventGroupKeyFieldsFragment | undefined;
      let bestOrder = Number.POSITIVE_INFINITY;

      if (roots === undefined) {
        return keys[0];
      }

      for (const key of keys) {
        const order =
          roots.get(
            `${key.path ?? key.label}`.split(TAG_PATH_SEPARATOR, 1).join(""),
          ) ?? Number.POSITIVE_INFINITY;

        if (order < bestOrder) {
          best = key;
          bestOrder = order;
        }
      }

      return best ?? keys[0];
    },
    [],
  );

  /**
   * Names the group an event falls under; each falls under one, so a cell's counts add up.
   */
  const createGroupOf = useCallback(
    (
      grouping: readonly EventGroupLevelInput[],
      roots?: ReadonlyMap<string, number>,
      level = 0,
    ): ((event: CalendarEventRecord) => CalendarGroupReference) => {
      const first = grouping[level];
      const isDefault =
        first?.field === ALL_TAGS_FIELD && first.depth === undefined;
      const picksTags = !isDefault && first?.tags !== undefined;

      return (event) => {
        const key = picksTags
          ? findDeepestKey(event.groups[level])
          : getPrimaryKey(event, {
              level,
              roots: isDefault ? roots : undefined,
            });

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
    },
    [findDeepestKey, formatDerivedKey, getPrimaryKey],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createGroupOf, findDeepestKey, getPrimaryKey, getRootPlace };
}
