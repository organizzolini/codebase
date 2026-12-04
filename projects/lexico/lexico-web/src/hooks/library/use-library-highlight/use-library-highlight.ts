import { useMemo } from "react";

import type { LibraryMatchRow } from "../../../components/library/library-grid/library-grid.types";
import type { HighlightSegment } from "../../../components/library/library-highlight/library-highlight.types";
import type { UseLibraryHighlightResult } from "./use-library-highlight.types";

// 🧩 Hook

/**
 * Splits a value at the ranges a search matched.
 */
export function useLibraryHighlight(): UseLibraryHighlightResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Splits a value at the match ranges the API reported. */
    const highlightSegments = (
      value: string,
      field: string,
      matches: readonly LibraryMatchRow[],
    ): HighlightSegment[] => {
      const bold = Array.from({ length: value.length }, () => false);
      for (const match of matches) {
        if (match.field === field) {
          for (
            let index = Math.max(0, match.start);
            index < Math.min(match.end, value.length);
            index++
          ) {
            bold[index] = true;
          }
        }
      }

      const segments: HighlightSegment[] = [];
      for (let index = 0; index < value.length; index++) {
        const isBold = bold[index] ?? false;
        const last = segments.at(-1);
        if (last?.bold === isBold) {
          last.text += value.charAt(index);
        } else {
          segments.push({ bold: isBold, text: value.charAt(index) });
        }
      }

      return segments;
    };

    return { highlightSegments };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
