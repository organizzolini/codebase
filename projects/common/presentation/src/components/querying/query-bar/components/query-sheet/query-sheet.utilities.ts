import type { QueryState } from "../../query-bar.types";
import type { AttributeStrip } from "../attribute-menu/attribute-menu.types";

// 🌎 Public Functions

/** What each button counts: filters, an "or" being one, groups and sorts. */
export function countPicked({
  filtering,
  grouping,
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
    group: grouping?.levels?.length ?? 0,
    sort: sorting?.levels.length ?? 0,
  };
}

// 🔏 Private Functions
