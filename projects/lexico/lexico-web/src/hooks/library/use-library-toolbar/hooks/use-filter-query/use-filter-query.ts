import { useMemo } from "react";

import {
  createFilterQuery,
  createFilterRule,
  flattenFilterRules,
} from "@codebase/presentation";

import { libraryFilterSchema } from "../../../../../components/library/library-grid/library-grid-api.constants";
import {
  LIBRARY_LIST_KEYS,
  LIBRARY_LIST_OPERATORS,
  LIBRARY_RANGE_FILTERS,
  LIBRARY_RANGE_OPERATORS,
} from "../../../../../components/library/library-toolbar/library-toolbar.constants";

import type { LibraryFilterParameters } from "../../../../../components/library/library-grid/library-grid.types";
import type { UseFilterQueryResult } from "./use-filter-query.types";
import type {
  FilterOperator,
  FilterQuery,
  FilterRule,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Converts between filter rules and the library's filters.
 */
export function useFilterQuery(): UseFilterQueryResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A rule on one field, using that field's only operator.
     */
    const toRule = (
      key: string,
      operators: readonly FilterOperator[],
      value: unknown,
    ): FilterRule => {
      return createFilterRule({
        id: `rule-${key}`,
        operator: operators[0]?.value ?? "",
        path: [key],
        value,
      });
    };
    /**
     * One bound of a range value, or undefined when it is empty.
     */
    const toBound = (value: unknown, index: 0 | 1): number | undefined => {
      const bounds: unknown[] = Array.isArray(value) ? value : [];
      const bound = bounds[index];

      return typeof bound === "number" && !Number.isNaN(bound)
        ? bound
        : undefined;
    };
    /** Picked values as strings, whatever shape the editor handed over. */
    const toStrings = (value: unknown): string[] => {
      const items: unknown[] = Array.isArray(value) ? value : [];

      return items.filter((item): item is string => typeof item === "string");
    };
    /** Builds the filter tree the URL's filters describe, one rule each. */
    const toFilterQuery = (
      filters: Readonly<LibraryFilterParameters>,
    ): FilterQuery => {
      const lists: [string, readonly string[] | undefined][] = [
        ["eras", filters.eras],
        ["provinces", filters.provinces],
        ["inscriptionTypes", filters.inscriptionTypes],
        ["materials", filters.materials],
      ];
      const rules: FilterRule[] = [];

      for (const [key, values] of lists) {
        if (values !== undefined && values.length > 0) {
          rules.push(toRule(key, LIBRARY_LIST_OPERATORS, values));
        }
      }
      for (const { key } of LIBRARY_RANGE_FILTERS) {
        const minimum = filters[`${key}Minimum`];
        const maximum = filters[`${key}Maximum`];
        if (minimum !== undefined || maximum !== undefined) {
          rules.push(toRule(key, LIBRARY_RANGE_OPERATORS, [minimum, maximum]));
        }
      }

      return createFilterQuery(rules);
    };
    /** Reads the URL's filters from a filter tree, skipping incomplete chips. */
    const toFilterParameters = (
      query: FilterQuery,
    ): LibraryFilterParameters => {
      const raw: Record<string, unknown> = {};

      for (const rule of flattenFilterRules(query)) {
        const [key] = rule.path;
        if (key === undefined || rule.operator === "") {
          continue;
        }
        if (LIBRARY_LIST_KEYS.has(key)) {
          raw[key] = toStrings(rule.value);
        } else {
          raw[`${key}Minimum`] = toBound(rule.value, 0);
          raw[`${key}Maximum`] = toBound(rule.value, 1);
        }
      }

      return libraryFilterSchema.parse(raw);
    };

    return { toFilterParameters, toFilterQuery };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
