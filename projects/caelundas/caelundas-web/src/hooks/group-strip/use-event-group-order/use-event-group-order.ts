import { NATURAL_COLLATOR } from "../../../components/querying/query-bar/components/group-strip/components/event-group-order/event-group-order.constants";
import { PATH_SEPARATOR } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.constants";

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

/** Orders text alphanumerically a name at a time along a path, so parents precede children and "Harmonic 2" precedes "Harmonic 10". */
function compareNatural(left: string, right: string): number {
  const rightNames = right.split(PATH_SEPARATOR);

  for (const [index, name] of left.split(PATH_SEPARATOR).entries()) {
    const other = rightNames[index];

    if (other === undefined) {
      return 1;
    }

    const result = NATURAL_COLLATOR.compare(name, other);

    if (result !== 0) {
      return result;
    }
  }

  return left.split(PATH_SEPARATOR).length === rightNames.length ? 0 : -1;
}
