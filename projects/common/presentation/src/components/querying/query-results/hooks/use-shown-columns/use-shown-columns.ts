import { expandFacets } from "../../../query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities";

import type { Attribute } from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type { QueryCatalogOption } from "../../../query-bar/query-bar.types";
import type { UseShownColumnsResult } from "./use-shown-columns.types";

// 🧩 Hook

/**
 * Picks the columns that no heading above the rows shows.
 */
export function useShownColumns(): UseShownColumnsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toShownColumns };
}

// 🔏 Private Functions

/**
 * The columns, less each that a facet fixes: one its attribute lists as a
 * property, or is. Without properties, nothing is left out.
 */
function toShownColumns(
  columns: readonly QueryCatalogOption[],
  facets: readonly string[],
  attributes: readonly Attribute[],
): readonly QueryCatalogOption[] {
  const grouped = new Set(expandFacets(attributes, facets));
  const fixed = new Set<string>();

  // Loops rather than callbacks keep the call stacks shallow.
  for (const { properties, slug } of attributes) {
    if (!properties?.length) continue;

    for (const named of [slug, ...properties]) {
      if (grouped.has(slug) || grouped.has(named)) fixed.add(named);
    }
  }

  return columns.filter(({ slug }) => !fixed.has(slug));
}
