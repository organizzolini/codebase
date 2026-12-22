import { useState } from "react";

import { NO_FACET_KEYS } from "./use-facet-keys.constants";
import { toFacetKeys } from "./use-facet-keys.utilities";

import type { FacetKeys, UseFacetKeysResult } from "./use-facet-keys.types";

// 🧩 Hook

/**
 * Keys facets so that one moved or replaced stays mounted, keeping its focus.
 */
export function useFacetKeys(ids: readonly string[]): UseFacetKeysResult {
  // 🪝 Hooks
  const [kept, setKept] = useState<FacetKeys>(NO_FACET_KEYS);

  // 🏗 Setup
  const isSame =
    ids.length === kept.ids.length &&
    ids.every((id, index) => kept.ids[index] === id);
  const next = isSame ? kept : toFacetKeys(ids, kept);

  // State kept from the last render is adjusted during this one.
  if (!isSame) setKept(next);

  // 🎁 Result
  return { keys: next.keys };
}
