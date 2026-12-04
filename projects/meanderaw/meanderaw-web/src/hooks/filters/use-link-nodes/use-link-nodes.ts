import { useMemo } from "react";

import { useLinkRule } from "./hooks/use-link-rule/use-link-rule";

import type {
  FilterField,
  FilterNode,
} from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type { GalleryFilterNode } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";
import type { UseLinkNodesResult } from "./use-link-nodes.types";

// 🧩 Hook

/**
 * Reads the finished rules and groups a link holds.
 */
export function useLinkNodes(): UseLinkNodesResult {
  // 🪝 Hooks
  const { toLinkRule } = useLinkRule();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The fields by key.
     */
    const toFieldMap = (
      fields: readonly FilterField[],
    ): ReadonlyMap<string, FilterField> => {
      const byKey = new Map<string, FilterField>();

      for (const field of fields) {
        byKey.set(field.key, field);
      }

      return byKey;
    };
    /**
     * Reads the finished rules and groups under a group, leaving out the empty.
     */
    const toLinkNodes = (
      nodes: readonly GalleryFilterNode[],
      fields: ReadonlyMap<string, FilterField>,
    ): FilterNode[] => {
      const kept: FilterNode[] = [];

      for (const node of nodes) {
        if (node.type === "rule") {
          const rule = toLinkRule(node, fields);

          if (rule !== undefined) {
            kept.push(rule);
          }

          continue;
        }

        const rules = toLinkNodes(node.rules, fields);

        if (rules.length > 0) {
          kept.push({ combinator: node.combinator, rules });
        }
      }

      return kept;
    };

    return { toFieldMap, toLinkNodes, toLinkRule };
  }, [toLinkRule]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
