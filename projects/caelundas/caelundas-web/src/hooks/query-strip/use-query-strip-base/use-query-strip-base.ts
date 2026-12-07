import { FOLDABLE_STRIPS } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.constants";
import { toFoldSearch } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.utilities";

import type {
  FoldableStrip,
  StripFold,
} from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { UseQueryStripBaseResult } from "./use-query-strip-base.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives how the query strips fold: each strip's fold, the count text, whether a strip is attached and the fold it draws.
 */
export function useQueryStripBase(): UseQueryStripBaseResult {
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
  onChange: ((fold: string | undefined) => void) | undefined,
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
}

/**
 * The count button's text: how many facets are folded away, singular for one.
 */
function formatFoldCount(count: number): string {
  return `${String(count)} ${count === 1 ? "Facet" : "Facets"}`;
}

/**
 * Whether anything follows the strip's button that its edge must join: extras, a fold button or chips.
 */
function isStripAttached(
  extras: ReactNode,
  folded: StripFold | undefined,
  chipsFollow: boolean,
): boolean {
  return (
    (extras !== undefined && extras !== null) ||
    folded !== undefined ||
    chipsFollow
  );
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
