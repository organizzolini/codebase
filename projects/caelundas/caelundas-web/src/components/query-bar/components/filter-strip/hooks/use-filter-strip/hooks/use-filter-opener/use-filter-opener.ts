import { useMemo } from "react";

import { useQueryMenuItems } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items";
import { useGroupStripItems } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items";
import { TAG_PARENT_VALUE } from "../use-filter-cascader/use-filter-cascader.constants";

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
  const { toTaggedIds } = useGroupStripItems();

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
