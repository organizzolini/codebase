import { useMemo } from "react";

import { MAXIMUM_SHOWN_READINGS } from "../../../components/lexeme/lexeme-matched-forms/lexeme-matched-forms.constants";

import type { MatchedForm } from "../../../components/lexeme/lexeme-matched-forms/lexeme-matched-forms.types";
import type { UseMatchedFormsResult } from "./use-matched-forms.types";

// 🧩 Hook

/**
 * Folds matched readings beyond a maximum away.
 */
export function useMatchedForms(): UseMatchedFormsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Folds readings beyond a maximum away, returning those shown and hidden. */
    const collapseMatches = (
      matches: readonly MatchedForm[],
      maximum: number = MAXIMUM_SHOWN_READINGS,
    ): { hidden: string[]; shown: MatchedForm[] } => {
      let remaining = maximum;
      const hidden: string[] = [];
      const shown: MatchedForm[] = [];

      for (const { groups, text } of matches) {
        const kept = groups.slice(0, remaining);

        remaining -= kept.length;
        hidden.push(
          ...groups
            .slice(kept.length)
            .map((group) => `${text} ${group.join(" ")}`),
        );
        if (kept.length > 0) {
          shown.push({ groups: kept, text });
        }
      }

      return { hidden, shown };
    };

    return { collapseMatches };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
