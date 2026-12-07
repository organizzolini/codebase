import { FOLDABLE_STRIPS } from "./query-strip-base.constants";

import type { FoldableStrip } from "./query-strip-base.types";

// 🌎 Public Functions

/**
 * The strips a link lists as folded, as one comma-separated value or a list, in the strips' order; unknown names are ignored.
 */
export function parseFoldedStrips(value: unknown): FoldableStrip[] {
  const names = new Set(
    (typeof value === "string" ? value.split(",") : []).map((name) =>
      name.trim(),
    ),
  );

  return FOLDABLE_STRIPS.filter((strip) => names.has(strip));
}

/**
 * The link's value for the folded strips; none when none are folded.
 */
export function toFoldSearch(
  strips: readonly FoldableStrip[],
): string | undefined {
  return strips.length === 0 ? undefined : strips.join(",");
}

// 🔏 Private Functions
