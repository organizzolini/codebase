import { useCallback } from "react";

import { ALL_TAGS_FIELD } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import {
  AGGREGATE_SORT_KEYS,
  EVENT_ORDERED_SORT_KEYS,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";

import type { CellGroupOrdering } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../../../graphql/generated/operations";
import type { UseGroupSettingsResult } from "./use-group-settings.types";

// 🧩 Hook

/**
 * Gives group settings functions.
 */
export function useGroupSettings(): UseGroupSettingsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Each tag root's place in the order the API lists them, those that group by default ahead of the rest.
   */
  const getRootOrder = useCallback(
    (facets: readonly FacetFieldsFragment[]): Map<string, number> => {
      const order = new Map<string, number>();

      for (const [index, facet] of facets.entries()) {
        order.set(
          facet.name,
          facet.isDefaultGroup ? index : facets.length + index,
        );
      }

      return order;
    },
    [],
  );

  /**
   * Whether the grouping is the default: every tag root at its first level.
   */
  const isDefaultGrouping = useCallback(
    (grouping: readonly EventGroupLevelInput[]): boolean => {
      const [first] = grouping;

      return first?.field === ALL_TAGS_FIELD && first.depth === undefined;
    },
    [],
  );

  /**
   * Whether a level groups by the tags it picks, which it does only when it is not the default grouping.
   */
  const isPickingTags = useCallback(
    (
      grouping: readonly EventGroupLevelInput[],
      level: number,
      isDefault: boolean,
    ): boolean => {
      return !isDefault && grouping[level]?.tags !== undefined;
    },
    [],
  );

  /**
   * What a sort asks of a cell's groups: whether the API ordered the events, and the sorts that measure a group.
   */
  const toGroupSort = useCallback(
    (
      sorts: readonly QuerySortLevel[] | undefined,
      roots: ReadonlyMap<string, number> | undefined,
    ): CellGroupOrdering => {
      const levels = sorts ?? [];
      const aggregates: QuerySortLevel[] = [];

      // Only the levels before the first event sort count: an earlier level wins.
      for (const level of levels) {
        if (!AGGREGATE_SORT_KEYS.has(level.sortKey)) {
          break;
        }

        aggregates.push(level);
      }

      let isSorted = false;

      for (const level of levels) {
        if (EVENT_ORDERED_SORT_KEYS.has(level.sortKey)) {
          isSorted = true;
          break;
        }
      }

      return {
        aggregates,
        isSorted,
        roots,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getRootOrder, isDefaultGrouping, isPickingTags, toGroupSort };
}
