import { useMemo } from "react";

import {
  CATEGORY_VARIANTS,
  SOLID_VARIANTS,
  TAGS,
} from "../../../components/forms/inflection-tag/inflection-tag.constants";

import type { TagDescription } from "../../../components/forms/inflection-tag/inflection-tag.types";
import type { UseInflectionTagResult } from "./use-inflection-tag.types";

// 🧩 Hook

/**
 * Describes a grammatical value as a tag.
 */
export function useInflectionTag(): UseInflectionTagResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** A grammatical value's label, spoken name, and badge color. */
    const describeTag = (value: string, selected = false): TagDescription => {
      const name = value.replaceAll(/([A-Z])/gu, " $1").toLowerCase();
      const tag = TAGS[value];

      return tag === undefined
        ? { label: value, name, variant: "outline" }
        : {
            label: tag.label,
            name,
            variant: selected
              ? SOLID_VARIANTS[tag.category]
              : CATEGORY_VARIANTS[tag.category],
          };
    };

    return { describeTag };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
