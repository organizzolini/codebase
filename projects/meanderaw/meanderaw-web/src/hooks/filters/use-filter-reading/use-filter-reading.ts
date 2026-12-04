import { useMemo } from "react";

import { isWithinLimits } from "../../../components/gallery/gallery-filters/components/filter-model/filter-limits.utilities";
import { sanitizeRows } from "../../../components/gallery/gallery-filters/components/filter-model/filter-rows.utilities";
import {
  REPEATS_FIELDS,
  ROWS_FIELDS,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";
import {
  DEFAULT_REPEATS,
  MAXIMUM_REPEATS,
  MINIMUM_REPEATS,
} from "../../use-gallery-search/use-gallery-search.constants";
import { useLinkNodes } from "../use-link-nodes/use-link-nodes";
import { useRequiredRules } from "../use-required-rules/use-required-rules";
import { useRuleCount } from "../use-rule-count/use-rule-count";

import type {
  FilterField,
  FilterGroup,
} from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterQuery,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";
import type { UseFilterReadingResult } from "./use-filter-reading.types";

// 🧩 Hook

/**
 * Reads the Filters tree as the link holds it, and counts its rules.
 */
export function useFilterReading(): UseFilterReadingResult {
  // 🪝 Hooks
  const { findRequired, isRequiredNode } = useRequiredRules();

  const { toFieldMap, toLinkNodes, toLinkRule } = useLinkNodes();
  const { countRules } = useRuleCount();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Reads the repeats a rule holds: a whole number from the least to the most, else the default.
     */
    const readRepeats = (value: unknown): number => {
      return typeof value === "number" &&
        Number.isInteger(value) &&
        value >= MINIMUM_REPEATS &&
        value <= MAXIMUM_REPEATS
        ? value
        : DEFAULT_REPEATS;
    };
    /**
     * Reads the Filters tree as the link holds it, rows and repeats at their defaults when unfinished.
     */
    const fromFilterQuery = (
      query: GalleryFilterQuery,
      fields: readonly FilterField[],
    ): FilterLink => {
      const [rowsNode, repeatsNode] = findRequired(query.rules);
      const rows =
        rowsNode === undefined ? undefined : toLinkRule(rowsNode, ROWS_FIELDS);
      const repeats =
        repeatsNode === undefined
          ? undefined
          : toLinkRule(repeatsNode, REPEATS_FIELDS);
      const rules = toLinkNodes(
        query.rules.filter((node) => !isRequiredNode(node)),
        toFieldMap(fields),
      );
      const filter: FilterGroup = { combinator: query.combinator, rules };

      return {
        filter:
          rules.length === 0 || !isWithinLimits(filter) ? undefined : filter,
        repeats: readRepeats(repeats?.value),
        rows: sanitizeRows(
          rows === undefined
            ? undefined
            : { operator: rows.operator, value: rows.value },
        ),
      };
    };

    /**
     * Counts the finished rules of a tree the link would hold, rows and repeats aside.
     */
    const countActiveRules = (
      query: GalleryFilterQuery,
      fields: readonly FilterField[],
    ): number => {
      const { filter } = fromFilterQuery(query, fields);

      return filter === undefined ? 0 : countRules(filter);
    };

    return { countActiveRules, fromFilterQuery };
  }, [
    countRules,
    findRequired,
    isRequiredNode,
    toLinkRule,
    toLinkNodes,
    toFieldMap,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
