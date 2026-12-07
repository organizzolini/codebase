import { useMemo } from "react";

import { isFinished } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.utilities";

import type { FilterGroup } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type { UseRuleCountResult } from "./use-rule-count.types";

// 🧩 Hook

/**
 * Counts the finished rules in a filter tree.
 */
export function useRuleCount(): UseRuleCountResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Counts the rules in a tree, however deeply nested.
     */
    const countRules = (group: FilterGroup): number => {
      let count = 0;

      for (const node of group.rules) {
        if ("rules" in node) {
          count += countRules(node);
        } else if (isFinished(node)) {
          count += 1;
        }
      }

      return count;
    };

    return { countRules };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
