import { useMemo } from "react";

import type { LexemeMatchInfo } from "../../../components/lexeme/lexeme-match/lexeme-match.types";
import type { UseLexemeMatchResult } from "./use-lexeme-match.types";

// 🧩 Hook

/**
 * Says how far a lexeme's match is from the query.
 */
export function useLexemeMatch(): UseLexemeMatchResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Says how far a match is from the query: its edit distance when fuzzy, or the letters a lemma has beyond it.
     */
    const describeExtent = (match: LexemeMatchInfo): string => {
      if (match.distance !== undefined) {
        return ` (${String(match.distance)} ${match.distance === 1 ? "edit" : "edits"} away)`;
      }
      if (match.extraLetters === undefined || match.extraLetters === 0) {
        return "";
      }
      return ` (+${String(match.extraLetters)} ${match.extraLetters === 1 ? "letter" : "letters"})`;
    };

    return { describeExtent };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
