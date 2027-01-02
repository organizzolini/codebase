import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type { UsePickedCountResult } from "./use-picked-count.types";

// 🧩 Hook

/**
 * Counts what the query has picked.
 */
export function usePickedCount(): UsePickedCountResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { countPicked };
}

// 🔏 Private Functions

/** What each button counts: filters, an "or" being one, and facets. */
function countPicked({
  filtering,
  grouping,
  selecting,
  sorting,
}: QueryState): Record<AttributeStrip, number> {
  const joined = new Set<string>();
  let plain = 0;

  for (const { either } of filtering?.rules ?? []) {
    if (either === undefined) plain++;
    else joined.add(either);
  }

  return {
    filter: plain + joined.size,
    group: grouping?.facets.length ?? 0,
    select: selecting?.attributes.length ?? 0,
    sort: sorting?.facets.length ?? 0,
  };
}
