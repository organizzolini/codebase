import { PATH_SEPARATOR } from "../../../../../../../calendar-frame/events-api.constants";
import { NATURAL_COLLATOR } from "../../../../../layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";

import type { UseEventGroupOrderResult } from "./use-event-group-order.types";

// 🧩 Hook

/**
 * Orders names naturally along a path, so parents precede children and "Harmonic 2" precedes "Harmonic 10".
 */
export function useEventGroupOrder(): UseEventGroupOrderResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { compareNatural };
}

// 🔏 Private Functions

/** Orders text alphanumerically a slug at a time along a path, so parents precede children and "Harmonic 2" precedes "Harmonic 10". */
function compareNatural(left: string, right: string): number {
  const rightSlugs = right.split(PATH_SEPARATOR);

  for (const [index, slug] of left.split(PATH_SEPARATOR).entries()) {
    const other = rightSlugs[index];

    if (other === undefined) {
      return 1;
    }

    const result = NATURAL_COLLATOR.compare(slug, other);

    if (result !== 0) {
      return result;
    }
  }

  return left.split(PATH_SEPARATOR).length === rightSlugs.length ? 0 : -1;
}
