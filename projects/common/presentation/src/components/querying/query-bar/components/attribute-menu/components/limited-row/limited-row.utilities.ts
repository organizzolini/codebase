import { toFilterLimitReason } from "../../../../query-bar.utilities";

import type { QueryState } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../attribute-menu.types";

// 🌎 Public Functions

/** Why a toggled query passes its limit by growing; clears never do. */
export function toOverReason(
  {
    maximum,
    query,
    strip,
  }: { maximum: number; query: QueryState; strip: AttributeStrip },
  next: QueryState,
  [nodes, held]: readonly [number, number],
): string | undefined {
  if (strip === "filter") {
    return nodes > maximum && nodes > held
      ? toFilterLimitReason(maximum)
      : undefined;
  }

  const key = strip === "group" ? "grouping" : "sorting";
  const count = next[key]?.levels?.length ?? 0;
  const name = strip === "group" ? "Grouping" : "Sorting";

  return count > maximum && count > (query[key]?.levels?.length ?? 0)
    ? `${name} limit reached: levels ${maximum}.`
    : undefined;
}

// 🔏 Private Functions
