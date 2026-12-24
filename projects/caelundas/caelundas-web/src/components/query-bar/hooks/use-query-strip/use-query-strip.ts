import type { StripFold } from "../../components/query-strip/query-strip.types";
import type { UseQueryStripResult } from "./use-query-strip.types";

// 🧩 Hook

/**
 * Gives how the query strips fold: the count text, whether a strip is attached and the fold it draws.
 */
export function useQueryStrip(): UseQueryStripResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatFoldCount, isStripAttached, toFoldedStrip };
}

// 🔏 Private Functions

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
