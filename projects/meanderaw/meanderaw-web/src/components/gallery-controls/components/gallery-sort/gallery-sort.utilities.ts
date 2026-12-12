import { DEFAULT_SORTS } from "../../../../hooks/use-gallery-search/use-gallery-search.constants";

import { SHAPE_SORT_FIELDS } from "./gallery-sort.constants";

import type { SortEntry } from "../../../../hooks/use-gallery-search/use-gallery-search.types";
import type { GalleryCharacteristic } from "../../../meanders-api/meanders-api.types";

// 🌎 Public Functions

/**
 * The sorts a link names that are shape fields or in the catalog, each once;
 * rows ascending when none is left.
 */
export function resolveSorts(
  sorts: readonly SortEntry[] | undefined,
  characteristics: readonly GalleryCharacteristic[],
): SortEntry[] {
  const kept: SortEntry[] = [];

  for (const entry of sorts ?? []) {
    const known =
      SHAPE_SORT_FIELDS.some(({ key }) => key === entry.field) ||
      characteristics.some(({ key }) => key === entry.field);

    if (known && !kept.some(({ field }) => field === entry.field)) {
      kept.push(entry);
    }
  }

  return kept.length === 0 ? [...DEFAULT_SORTS] : kept;
}

// 🔏 Private Functions
