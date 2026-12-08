import { FOLDABLE_STRIPS } from "../../../components/controls/query-strip/query-strip.constants";

import type {
  FoldableStrip,
  StripFold,
} from "../../../components/controls/query-strip/query-strip.types";
import type { UseQueryStripResult } from "./use-query-strip.types";

// 🧩 Hook

/**
 * Gives how the query strips fold: each strip's fold, the count text, whether a strip is attached and the fold it draws.
 */
export function useQueryStrip(): UseQueryStripResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { createStripFolds, formatFoldCount, isStripAttached, toFoldedStrip };
}

// 🔏 Private Functions

/**
 * The fold of each strip from the folded strips the link lists; none where a change cannot be written.
 */
function createStripFolds(
  folded: readonly FoldableStrip[],
  onChange: ((folded: readonly FoldableStrip[]) => void) | undefined,
): Record<FoldableStrip, StripFold | undefined> {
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
        FOLDABLE_STRIPS.filter((other) =>
          other === strip ? next : folded.includes(other),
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
}

/**
 * The count button's text: how many facets are folded away, singular for one.
 */
function formatFoldCount(count: number): string {
  return `${String(count)} ${count === 1 ? "Facet" : "Facets"}`;
}

/**
 * Whether anything follows the strip's opener that its edge must join: a fold button or facets.
 */
function isStripAttached(
  folded: StripFold | undefined,
  facetsFollow: boolean,
): boolean {
  return folded !== undefined || facetsFollow;
}

/**
 * The fold a strip draws: its own while folded with a facet to fold, none otherwise, so a strip with no facets stays plain.
 */
function toFoldedStrip(
  fold: StripFold | undefined,
  count: number,
): StripFold | undefined {
  return fold?.isFolded === true && count > 0 ? fold : undefined;
}
