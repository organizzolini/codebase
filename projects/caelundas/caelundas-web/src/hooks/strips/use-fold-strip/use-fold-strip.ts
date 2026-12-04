import { useMemo } from "react";

import { FOLDABLE_STRIPS } from "../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.constants";
import { toFoldSearch } from "../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities";

import type {
  FoldableStrip,
  StripFold,
} from "../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.types";
import type { UseFoldStripResult } from "./use-fold-strip.types";

// 🧩 Hook

/**
 * Builds each strip's fold and the fold count's text.
 */
export function useFoldStrip(): UseFoldStripResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The fold a strip draws: its own while folded, none otherwise. */
    const toFoldedStrip = (
      fold: StripFold | undefined,
      count: number,
    ): StripFold | undefined => {
      return fold?.isFolded === true && count > 0 ? fold : undefined;
    };
    /** The count button's text: how many facets are folded away. */
    const formatFoldCount = (count: number): string => {
      return `${String(count)} ${count === 1 ? "Facet" : "Facets"}`;
    };
    /** The fold of each strip from the folded strips the link lists. */
    const createStripFolds = (
      folded: readonly FoldableStrip[],
      onChange: ((fold: string | undefined) => void) | undefined,
    ): Record<FoldableStrip, StripFold | undefined> => {
      const folds: Record<FoldableStrip, StripFold | undefined> = {
        filter: undefined,
        group: undefined,
        select: undefined,
        sort: undefined,
      };

      if (onChange === undefined) {
        return folds;
      }

      for (const strip of FOLDABLE_STRIPS) {
        const isFolded = folded.includes(strip);
        const write = (next: boolean): void => {
          onChange(
            toFoldSearch(
              FOLDABLE_STRIPS.filter((other) =>
                other === strip ? next : folded.includes(other),
              ),
            ),
          );
        };

        folds[strip] = {
          isFolded,
          onFold: () => {
            write(true);
          },
          onUnfold: () => {
            write(false);
          },
        };
      }

      return folds;
    };

    return { createStripFolds, formatFoldCount, toFoldedStrip };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
