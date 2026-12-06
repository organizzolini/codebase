import { useMemo } from "react";

import { isWithinLimits } from "../../../components/gallery/gallery-filters/components/filter-model/filter-limits.utilities";
import {
  REPEATS_FILTER_FIELD,
  ROWS_FILTER_FIELD,
} from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.constants";
import { useLinkNodes } from "../use-link-nodes/use-link-nodes";
import { useRequiredRules } from "../use-required-rules/use-required-rules";

import type { FilterField } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterNode,
  GalleryFilterQuery,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";
import type { UseFilterChecksResult } from "./use-filter-checks.types";

// 🧩 Hook

/**
 * Checks a query or a link.
 */
export function useFilterChecks(): UseFilterChecksResult {
  // 🪝 Hooks
  const { isRequiredNode } = useRequiredRules();

  const { toFieldMap, toLinkNodes } = useLinkNodes();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether two links hold the same filter, rows rule and repeats.
     */
    const isSameFilterLink = (left: FilterLink, right: FilterLink): boolean => {
      return JSON.stringify(left) === JSON.stringify(right);
    };
    /**
     * Whether a node or descendant is negated, which the link cannot hold.
     */
    const hasNegation = (node: GalleryFilterNode): boolean => {
      return node.type === "rule"
        ? node.negated === true
        : node.rules.some((child) => hasNegation(child));
    };
    /**
     * Whether an edit may land within the API's nesting and size limits.
     */
    const isQueryAllowed = (
      query: GalleryFilterQuery,
      fields: readonly FilterField[],
    ): boolean => {
      const countOf = (field: FilterField): number =>
        query.rules.filter(
          (node) => isRequiredNode(node) && node.path.at(-1) === field.key,
        ).length;
      const rules = toLinkNodes(
        query.rules.filter((node) => !isRequiredNode(node)),
        toFieldMap(fields),
      );

      return (
        countOf(ROWS_FILTER_FIELD) === 1 &&
        countOf(REPEATS_FILTER_FIELD) === 1 &&
        !query.rules.some((node) => hasNegation(node)) &&
        isWithinLimits({ combinator: query.combinator, rules })
      );
    };
    return { isQueryAllowed, isSameFilterLink };
  }, [isRequiredNode, toLinkNodes, toFieldMap]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
