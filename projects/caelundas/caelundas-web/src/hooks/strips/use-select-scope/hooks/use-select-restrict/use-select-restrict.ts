import { useMemo } from "react";

import { DERIVED_FIELD_IDS } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { SORT_OPTIONS } from "../../../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.constants";

import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseSelectRestrictResult } from "./use-select-restrict.types";

// 🧩 Hook

/**
 * Holds restrictSortKeys, restrictGroupFields, isTagSelected, isDerivedFieldSelected.
 */
export function useSelectRestrict(): UseSelectRestrictResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The sort keys for the selected columns, each with its column. */
    const restrictSortKeys = (
      selected: readonly string[],
    ): readonly string[] => {
      const offered: Readonly<Record<string, boolean>> = {
        count: true,
        duration: selected.includes("duration"),
        end: selected.includes("end"),
        first: selected.includes("start") || selected.includes("end"),
        name: selected.includes("name"),
        order: true,
        start: selected.includes("start"),
      };
      const keys: string[] = [];

      for (const option of SORT_OPTIONS) {
        if (offered[option.key] === true) {
          keys.push(option.key);
        }
      }

      return keys;
    };
    /** The tag roots a sort may rank by, selected or by tag. */
    const restrictGroupFields = (
      fields: readonly EventGroupField[],
      selected: readonly string[],
    ): EventGroupField[] => {
      const kept: EventGroupField[] = [];

      for (const field of fields) {
        if (selected.includes(field.id)) {
          kept.push(field);
          continue;
        }

        const nodes = field.nodes.filter((node) => selected.includes(node.id));

        if (nodes.length > 0) {
          kept.push({ ...field, nodes });
        }
      }

      return kept;
    };
    /** Whether a tag root or its tag is among the selected columns. */
    const isTagSelected = (
      rootId: string,
      tagIds: readonly string[],
      selected: readonly string[],
    ): boolean => {
      return (
        selected.includes(rootId) || tagIds.some((id) => selected.includes(id))
      );
    };
    /** Whether a derived filter field fits a selected column: Name for text. */
    const isDerivedFieldSelected = (
      id: string,
      selected: readonly string[],
    ): boolean => {
      const start = selected.includes("start");
      const end = selected.includes("end");

      if (id === DERIVED_FIELD_IDS.text) {
        return selected.includes("name");
      }

      if (id === DERIVED_FIELD_IDS.durationMinutes) {
        return start && end;
      }

      return start || end;
    };

    return {
      isDerivedFieldSelected,
      isTagSelected,
      restrictGroupFields,
      restrictSortKeys,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
