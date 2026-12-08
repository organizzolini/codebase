import { useMemo } from "react";

import { TAG_PARENT_VALUE } from "../../../../../components/controls/query-cascader/components/filter-cascader/filter-cascader.constants";
import { DERIVED_FIELD_IDS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useQueryMenuItems } from "../../../../query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items";

import type { EventFilterField } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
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
  const {
    cascader,
    fields: allFields,
    offered: allOffered,
    onChange,
    query,
  } = options;

  // 🪝 Hooks
  const { createFilterItems, isValue, toFilterQuery, toFilterValue } = cascader;
  const { keepHiddenValues } = useQueryMenuItems();
  const { toTaggedIds } = useGroupStripItems();

  // 🏗 Setup
  // Weekday is picked in the date range facet's menu, not in this tree.
  const fields = useMemo(() => withoutWeekday(allFields), [allFields]);
  const offered = useMemo(() => withoutWeekday(allOffered), [allOffered]);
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

// 🔏 Private Functions

/**
 * The fields without the weekday, which the date range facet holds.
 */
function withoutWeekday(
  fields: readonly EventFilterField[],
): EventFilterField[] {
  const kept: EventFilterField[] = [];

  for (const field of fields) {
    if (field.id !== DERIVED_FIELD_IDS.weekday) {
      kept.push(field);
    }
  }

  return kept;
}
