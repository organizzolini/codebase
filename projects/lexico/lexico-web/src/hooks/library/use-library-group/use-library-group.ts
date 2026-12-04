import { useMemo } from "react";

import {
  LIBRARY_GROUP_DETAILS,
  LIBRARY_GROUP_FIELDS,
  LIBRARY_GROUP_VALUES,
} from "../../../components/library/library-group/library-group.constants";

import type { LibraryAuthorRow } from "../../../components/library/library-grid/library-grid.types";
import type { LibraryGroupField } from "../../../graphql/generated/operations";
import type { UseLibraryGroupResult } from "./use-library-group.types";

// 🧩 Hook

/**
 * Words, orders and toggles the library's group attributes.
 */
export function useLibraryGroup(): UseLibraryGroupResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Adds an attribute as the innermost group, or removes it. */
    const toggleGroup = (
      groups: readonly LibraryGroupField[],
      field: LibraryGroupField,
    ): LibraryGroupField[] => {
      return groups.includes(field)
        ? groups.filter((_, index) => index !== groups.indexOf(field))
        : [...groups, field];
    };
    /**
     * The levels in the order the attributes are given, dropping any not grouped.
     */
    const reorderGroups = (
      groups: readonly LibraryGroupField[],
      order: readonly string[],
    ): LibraryGroupField[] => {
      return order.flatMap((value) => {
        const field = LIBRARY_GROUP_FIELDS.get(value);

        return field !== undefined && groups.includes(field) ? [field] : [];
      });
    };
    /** The heading an author falls under: one value per group. */
    const groupHeading = (
      row: Readonly<LibraryAuthorRow>,
      groups: readonly LibraryGroupField[],
    ): null | string => {
      return groups.length === 0
        ? null
        : groups.map((group) => LIBRARY_GROUP_VALUES[group](row)).join(" / ");
    };
    /**
     * The wording of a group attribute, falling back to the field.
     */
    const describeGroup = (field: LibraryGroupField): string => {
      return LIBRARY_GROUP_DETAILS.get(field)?.label ?? field;
    };

    return { describeGroup, groupHeading, reorderGroups, toggleGroup };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
