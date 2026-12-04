import { useMemo } from "react";

import {
  REPEATS_FILTER_FIELD,
  ROWS_FILTER_FIELD,
} from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.constants";
import { DEFAULT_FILTER_LINK } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";

import type { RowsFilter } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  GalleryFilterNode,
  GalleryFilterQuery,
  GalleryFilterRule,
  GalleryFilterValue,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";
import type { UseRequiredRulesResult } from "./use-required-rules.types";

// 🧩 Hook

/**
 * Finds and restores the rows and repeats rules.
 */
export function useRequiredRules(): UseRequiredRulesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The two rules every filter holds, rows then repeats.
     */
    const toRequiredNodes = (
      rows: RowsFilter,
      repeats: GalleryFilterValue,
    ): GalleryFilterNode[] => {
      return [
        {
          id: ROWS_FILTER_FIELD.key,
          operator: rows.operator,
          path: [ROWS_FILTER_FIELD.category, ROWS_FILTER_FIELD.key],
          type: "rule",
          value: rows.value,
        },
        {
          id: REPEATS_FILTER_FIELD.key,
          operator: "eq",
          path: [REPEATS_FILTER_FIELD.category, REPEATS_FILTER_FIELD.key],
          type: "rule",
          value: repeats,
        },
      ];
    };
    /**
     * Whether a node is a rule on rows or repeats.
     */
    const isRequiredNode = (
      node: GalleryFilterNode,
    ): node is GalleryFilterRule => {
      return (
        node.type === "rule" &&
        (node.path.at(-1) === ROWS_FILTER_FIELD.key ||
          node.path.at(-1) === REPEATS_FILTER_FIELD.key)
      );
    };
    /**
     * The rule nodes on rows and on repeats, if the tree holds them.
     */
    const findRequired = (
      nodes: readonly GalleryFilterNode[],
    ): [GalleryFilterRule | undefined, GalleryFilterRule | undefined] => {
      const rules = nodes.filter((candidate): candidate is GalleryFilterRule =>
        isRequiredNode(candidate),
      );

      return [
        rules.find((rule) => rule.path.at(-1) === ROWS_FILTER_FIELD.key),
        rules.find((rule) => rule.path.at(-1) === REPEATS_FILTER_FIELD.key),
      ];
    };
    /**
     * Puts rows and repeats back at the head of a tree that lost them, at their defaults, each once.
     */
    const ensureRequiredRules = (
      query: GalleryFilterQuery,
    ): GalleryFilterQuery => {
      const [defaultRows, defaultRepeats] = toRequiredNodes(
        DEFAULT_FILTER_LINK.rows,
        DEFAULT_FILTER_LINK.repeats,
      );
      const rows = query.rules.find(
        (node) =>
          isRequiredNode(node) && node.path.at(-1) === ROWS_FILTER_FIELD.key,
      );
      const repeats = query.rules.find(
        (node) =>
          isRequiredNode(node) && node.path.at(-1) === REPEATS_FILTER_FIELD.key,
      );

      return {
        ...query,
        rules: [
          rows ?? defaultRows,
          repeats ?? defaultRepeats,
          ...query.rules.filter((node) => !isRequiredNode(node)),
        ].filter((node) => node !== undefined),
      };
    };

    return {
      ensureRequiredRules,
      findRequired,
      isRequiredNode,
      toRequiredNodes,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
