import { useMemo } from "react";

import {
  LETTER_BRANCH,
  LETTER_NAME,
  MEASURE_SUFFIX,
  NESTED_CATEGORY,
  NESTING_THRESHOLD,
} from "../../../components/gallery/gallery-cascader/gallery-cascader.constants";

import type { PickerField } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";
import type { UseCategoryTrailsResult } from "./use-category-trails.types";

// 🧩 Hook

/**
 * Maps fields to their cascader trails.
 */
export function useCategoryTrails(): UseCategoryTrailsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Names a submatrix characteristic's sub-categories from its name: Letter, script, letter; else the noun counted.
     */
    const locateSubCategory = (name: string): string[] => {
      const [, letter, script] = LETTER_NAME.exec(name) ?? [];

      if (letter !== undefined && script !== undefined) {
        return [LETTER_BRANCH, script, letter];
      }

      const words = name.replace(MEASURE_SUFFIX, "").split(" ");
      const noun = words.at(-1) ?? name;

      // A lone letter is a part of what it follows, like "Embedded U".
      return [noun.length === 1 ? (words.at(-2) ?? noun) : noun];
    };
    /**
     * The branch ids along a trail, then the key: a filter field's path.
     */
    const toFieldPath = (trail: readonly string[], key: string): string[] => {
      return [
        ...trail.map((_, index) => trail.slice(0, index + 1).join("/")),
        key,
      ];
    };
    /**
     * Maps each field's key to its branches, outermost first: category, then a large submatrix's script and letter or noun.
     */
    const createTrails = (
      fields: readonly Pick<PickerField, "category" | "key" | "label">[],
    ): Map<string, string[]> => {
      let held = 0;

      for (const { category } of fields) {
        held += category === NESTED_CATEGORY ? 1 : 0;
      }

      const trails = new Map<string, string[]>();

      for (const { category, key, label } of fields) {
        trails.set(
          key,
          category === NESTED_CATEGORY && held > NESTING_THRESHOLD
            ? [category, ...locateSubCategory(label)]
            : [category],
        );
      }

      return trails;
    };

    return { createTrails, locateSubCategory, toFieldPath };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
