import { useMemo } from "react";

import { CATEGORY_PREFIX } from "../../../components/gallery/gallery-cascader/gallery-cascader.constants";
import { useBranchNesting } from "../use-branch-nesting/use-branch-nesting";
import { useCategoryTrails } from "../use-category-trails/use-category-trails";

import type { PickerField } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";
import type { UseFieldNodesResult } from "./use-field-nodes.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the cascader's tree of fields.
 */
export function useFieldNodes(): UseFieldNodesResult {
  // 🪝 Hooks
  const { createTrails } = useCategoryTrails();

  const { nestBranches } = useBranchNesting();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Builds the cascader's tree: a branch per category, shape first, with a sub-category branch each in a large submatrix.
     */
    const createFieldNodes = (
      fields: readonly PickerField[],
    ): CascaderNode[] => {
      const trails = createTrails(fields);

      return nestBranches<CascaderNode>(
        fields.map((field) => ({
          leaf: {
            description: field.description,
            keywords: [field.key, field.label],
            label: field.label,
            value: field.key,
          },
          trail: trails.get(field.key) ?? [field.category],
        })),
        ({ children, id, label }): CascaderNode => ({
          children,
          label,
          value: `${CATEGORY_PREFIX}${id}`,
        }),
      );
    };

    return { createFieldNodes };
  }, [createTrails, nestBranches]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
