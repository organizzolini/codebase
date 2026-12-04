import { useMemo } from "react";

import { ZODIAC_DIMENSIONS } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.constants";
import { TAG_FIELD_PREFIX } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { SHARED_SEPARATOR } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.constants";
import { isOfferedRow } from "../../../../../components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities";

import type { EventFacetValue } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseStripItemsResult } from "./use-strip-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads, picks and nests the rows of the group menu.
 */
export function useStripItems(): UseStripItemsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The tag id a row's value holds.
     */
    const toTagId = (value: string): string => {
      return value.split(SHARED_SEPARATOR)[0] ?? value;
    };
    /**
     * The tag ids a click leaves ticked.
     */
    const toTaggedIds = (
      next: readonly string[],
      previous: readonly string[],
    ): string[] => {
      const before = new Set<string>();
      const changed = new Set<string>();
      const ticked = new Set<string>();

      for (const value of previous) {
        before.add(toTagId(value));

        if (!next.includes(value)) {
          changed.add(toTagId(value));
        }
      }

      for (const value of next) {
        if (!before.has(toTagId(value)) || !changed.has(toTagId(value))) {
          ticked.add(toTagId(value));
        }
      }

      return [...ticked];
    };
    /**
     * The list's values for ticked ids.
     */
    const toRowValues = (
      ids: readonly string[],
      fields: readonly Readonly<{ values: readonly EventFacetValue[] }>[],
    ): string[] => {
      const values: string[] = [];
      const shared = new Set<string>();

      for (const field of fields) {
        for (const value of field.values) {
          if (ids.includes(value.id) && (value.alsoUnder ?? []).length > 0) {
            shared.add(value.id);
            values.push(`${value.id}${SHARED_SEPARATOR}${value.path}`);
          }
        }
      }

      for (const id of ids) {
        if (!shared.has(id)) {
          values.push(id);
        }
      }

      return values;
    };
    /**
     * Nests Element, Modality and Polarity inside Zodiac.
     */
    const nestZodiacNodes = (
      nodes: readonly CascaderNode[],
    ): CascaderNode[] => {
      const kept: CascaderNode[] = [];
      const moved: CascaderNode[] = [];
      let zodiac = -1;

      for (const node of nodes) {
        if (ZODIAC_DIMENSIONS.includes(node.label)) {
          moved.push(node);
        } else {
          kept.push(node);
          zodiac = node.label === "Zodiac" ? kept.length - 1 : zodiac;
        }
      }

      const target = kept[zodiac];

      if (target === undefined || moved.length === 0) {
        return [...nodes];
      }

      kept[zodiac] = {
        ...target,
        children: [...(target.children ?? []), ...moved],
      };

      return kept;
    };
    /**
     * Whether a row is a pick: a tag or derived period.
     */
    const isPickedRow = (node: Readonly<CascaderNode>): boolean => {
      return isOfferedRow(node) && !node.value.startsWith(TAG_FIELD_PREFIX);
    };

    return { isPickedRow, nestZodiacNodes, toRowValues, toTaggedIds, toTagId };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
