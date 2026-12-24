import { useMemo } from "react";

import { useQueryMenuItems } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items";
import { useGroupStripItems } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items";

import type {
  UseFilterOpenerOptions,
  UseFilterOpenerResult,
} from "./use-filter-opener.types";

// 🧩 Hook

/**
 * Gives the tree of values the Filter button opens, which ticks a value into its field's rule.
 */
export function useFilterOpener(
  options: Readonly<UseFilterOpenerOptions>,
): UseFilterOpenerResult {
  const { cascader, fields, onChange, query } = options;

  // 🪝 Hooks
  const { createFilterItems, isValue, toFilterQuery, toFilterValue } = cascader;
  const { keepHiddenValues } = useQueryMenuItems();
  const { listFolderValues } = useGroupStripItems();

  // 🏗 Setup
  const items = useMemo(
    () => createFilterItems(fields),
    [createFilterItems, fields],
  );
  const current = toFilterValue(fields, query);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    branchTags: true,
    cascade: false,
    defaultExpanded: listFolderValues(items),
    items,
    multiple: true,
    onValueChange: (next) => {
      onChange(
        toFilterQuery(keepHiddenValues(next, current, items), fields, query),
      );
    },
    parentBoxes: true,
    placeholder: "Filter by...",
    selectable: isValue,
    value: current,
  };
}
