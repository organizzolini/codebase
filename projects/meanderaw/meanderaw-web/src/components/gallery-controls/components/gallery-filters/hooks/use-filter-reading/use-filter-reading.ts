import { useMemo } from "react";

import {
  MAXIMUM_REPEATS,
  MINIMUM_REPEATS,
} from "../../../../../../hooks/use-gallery-search/use-gallery-search.constants";
import {
  DEFAULT_REPEATS,
  REPEATS_FIELDS,
  ROWS_FIELDS,
} from "../../../../gallery-controls.constants";
import {
  isWithinLimits,
  sanitizeRows,
} from "../../../../gallery-controls.utilities";
import { useLinkNodes } from "../use-link-nodes/use-link-nodes";
import { useRequiredRules } from "../use-required-rules/use-required-rules";

import { useRuleCount } from "./hooks/use-rule-count/use-rule-count";

import type {
  FilterField,
  FilterGroup,
  FilterLink,
  GalleryFilterQuery,
} from "../../../../gallery-controls.types";
import type { UseFilterReadingResult } from "./use-filter-reading.types";

// 🧩 Hook

/**
 * Reads the Filters tree as the link holds it; counts rules.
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
     * Reads a rule's repeats: a whole number in range, else the default.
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
     * Reads the Filters tree as the link holds it, defaulting unfinished rules.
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
     * Counts the link's finished rules, excluding rows and repeats.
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
