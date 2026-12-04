import { useMemo } from "react";

import { SHAPE_SORT_FIELDS } from "../../../components/gallery/gallery-sort/gallery-sort.constants";
import { MAXIMUM_SORTS } from "../../use-gallery-search/use-gallery-search.constants";

import type { PickerField } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";
import type { GalleryCharacteristic } from "../../../components/gallery/meander-gallery/meanders-api.types";
import type { SortEntry } from "../../use-gallery-search/use-gallery-search.types";
import type { UseGallerySortResult } from "./use-gallery-sort.types";

// 🧩 Hook

/**
 * Builds the sort fields, flips a sort and toggles a field.
 */
export function useGallerySort(): UseGallerySortResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Flips the direction of the sort at a place, leaving the rest as they are.
     */
    const reverseSort = (
      sorts: readonly SortEntry[],
      index: number,
    ): SortEntry[] => {
      return sorts.map((entry, position) =>
        position === index
          ? { ...entry, direction: entry.direction === "asc" ? "desc" : "asc" }
          : entry,
      );
    };
    /**
     * Builds the checklist's fields: the shape fields, then the catalog.
     */
    const createSortFields = (
      characteristics: readonly GalleryCharacteristic[],
    ): PickerField[] => {
      return [
        ...SHAPE_SORT_FIELDS.map(
          ({ description, key, label }): PickerField => ({
            category: "shape",
            description,
            key,
            label,
          }),
        ),
        ...characteristics.map(
          ({ category, description, key, name }): PickerField => ({
            category,
            description,
            key,
            label: name,
          }),
        ),
      ];
    };

    /**
     * Adds a field ascending at the end, up to the most, or removes it.
     */
    const toggleSort = (
      sorts: readonly SortEntry[],
      key: string,
    ): SortEntry[] => {
      if (sorts.some(({ field }) => field === key)) {
        return sorts.filter(({ field }) => field !== key);
      }

      return [...sorts, { direction: "asc" as const, field: key }].slice(
        0,
        MAXIMUM_SORTS,
      );
    };

    return { createSortFields, reverseSort, toggleSort };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
