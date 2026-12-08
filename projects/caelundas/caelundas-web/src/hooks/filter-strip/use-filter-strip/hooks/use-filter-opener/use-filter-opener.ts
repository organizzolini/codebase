import { useMemo } from "react";

import { TAG_PARENT_VALUE } from "../../../../../components/controls/query-cascader/components/filter-cascader/filter-cascader.constants";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useQueryMenuItems } from "../../../../query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items";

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
  const { cascader, fields, offered, onChange, query } = options;

  // 🪝 Hooks
  const { createFilterItems, isValue, toFilterQuery, toFilterValue } = cascader;
  const { keepHiddenValues } = useQueryMenuItems();
  const { toTaggedIds } = useGroupStripItems();

  // 🏗 Setup
  const items = useMemo(
    () => createFilterItems(offered),
    [createFilterItems, offered],
  );
  const current = toFilterValue(fields, query);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    branchTags: true,
    cascade: false,
    defaultExpanded: [TAG_PARENT_VALUE],
    items,
    multiple: true,
    onValueChange: (next) => {
      // A tag under several parents is one tag: a click on any of its rows ticks or clears them all.
      onChange(
        toFilterQuery(
          toTaggedIds(keepHiddenValues(next, current, items), current),
          fields,
          query,
        ),
      );
    },
    parentBoxes: true,
    placeholder: "Filter by...",
    selectable: isValue,
    value: current,
    verb: "Filter",
  };
}
