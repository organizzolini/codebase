import { useMemo } from "react";

import type { EventFacetValue } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupField } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseTagCountResult } from "./use-tag-count.types";

// 🧩 Hook

/**
 * Counts leaves, lists child tags and pluralizes names.
 */
export function useTagCount(): UseTagCountResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The ids of the tags with none beneath them.
     */
    const listLeafIds = (
      values: readonly EventFacetValue[],
      above: string,
    ): string[] => {
      const leaves = new Set<string>();

      for (const [index, value] of values.entries()) {
        if (
          (values[index + 1]?.depth ?? 0) <= value.depth &&
          (above === "" || value.path.startsWith(`${above} / `))
        ) {
          leaves.add(value.id);
        }
      }

      return [...leaves];
    };
    /**
     * Writes how many leaves are picked.
     */
    const countTags = (picked: number, beneath: number): string => {
      return beneath > picked
        ? `${String(picked)} of ${String(beneath)}`
        : String(picked);
    };
    /**
     * A word in the plural: a consonant and y become ies.
     */
    const pluralize = (word: string): string => {
      return /[b-df-hj-np-tv-z]y$/i.test(word)
        ? `${word.slice(0, -1)}ies`
        : `${word}s`;
    };
    /**
     * The depths and path prefixes of a parent's child rows.
     */
    const listParentRows = (
      values: readonly EventFacetValue[],
      parent: string | undefined,
    ): { depth: number; prefix: string }[] => {
      const rows = parent === undefined ? [{ depth: 0, prefix: "" }] : [];

      for (const value of values) {
        if (value.id === parent) {
          rows.push({ depth: value.depth, prefix: `${value.path} / ` });
        }
      }

      return rows;
    };
    /**
     * The ids of the tags directly beneath a tag.
     */
    const listChildTags = (
      field: Pick<EventGroupField, "values">,
      parent?: string,
    ): string[] => {
      const children: string[] = [];
      const above = listParentRows(field.values, parent);

      for (const value of field.values) {
        for (const row of above) {
          if (
            value.depth === row.depth + 1 &&
            value.path.startsWith(row.prefix) &&
            !children.includes(value.id)
          ) {
            children.push(value.id);
          }
        }
      }

      return children;
    };

    return { countTags, listChildTags, listLeafIds, pluralize };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
