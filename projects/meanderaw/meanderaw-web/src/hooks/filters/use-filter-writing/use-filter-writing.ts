import { useMemo } from "react";

import { ROOT_ID } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";
import { useCategoryTrails } from "../../cascader/use-category-trails/use-category-trails";
import { useRequiredRules } from "../use-required-rules/use-required-rules";

import type {
  FilterField,
  FilterNode,
} from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterNode,
  GalleryFilterQuery,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";
import type { UseFilterWritingResult } from "./use-filter-writing.types";

// 🧩 Hook

/**
 * Builds the Filters tree a link stands for.
 */
export function useFilterWriting(): UseFilterWritingResult {
  // 🪝 Hooks
  const { toRequiredNodes } = useRequiredRules();

  const { createTrails, toFieldPath } = useCategoryTrails();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The Filters tree's nodes for link nodes, each id drawn from its place under its parent's.
     */
    const toQueryNodes = (
      nodes: readonly FilterNode[],
      parentId: string,
      paths: ReadonlyMap<string, readonly string[]>,
    ): GalleryFilterNode[] => {
      const built: GalleryFilterNode[] = [];

      for (const [index, node] of nodes.entries()) {
        const id = `${parentId}-${String(index)}`;

        built.push(
          "rules" in node
            ? {
                combinator: node.combinator,
                id,
                rules: toQueryNodes(node.rules, id, paths),
                type: "group",
              }
            : {
                id,
                operator: node.operator,
                path: [...(paths.get(node.field) ?? ["shape", node.field])],
                type: "rule",
                value: node.value,
              },
        );
      }

      return built;
    };
    /**
     * Builds the Filters tree the link stands for: rows, repeats, then the tree's rules under its combinator.
     */
    const toFilterQuery = (
      link: FilterLink,
      fields: readonly FilterField[],
    ): GalleryFilterQuery => {
      const paths = new Map<string, string[]>();

      for (const [key, trail] of createTrails(fields)) {
        paths.set(key, toFieldPath(trail, key));
      }

      const { filter, repeats, rows } = link;

      return {
        combinator: filter?.combinator ?? "and",
        id: ROOT_ID,
        rules: [
          ...toRequiredNodes(rows, repeats),
          ...toQueryNodes(filter?.rules ?? [], ROOT_ID, paths),
        ],
        type: "group",
      };
    };

    return { toFilterQuery };
  }, [toRequiredNodes, createTrails, toFieldPath]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
