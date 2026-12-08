import { CalendarDays } from "lucide-react";
import { useMemo } from "react";

import { useGroupStripItems } from "../../../../../hooks/group-strip/use-group-strip-items/use-group-strip-items";
import { useFilterCascader } from "../../../../../hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader";
import { useQueryMenuTree } from "../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree";
import { QueryCascader } from "../../query-cascader";

import { TAG_PARENT_VALUE } from "./filter-cascader.constants";

import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The attributes to filter by, the filter shown, and the change handler.
 */
export interface FilterCascaderProperties {
  className?: string;
  fields: readonly EventFilterField[];
  /**
   * The fields offered to pick from, when fewer than `fields`; filters already on the others stay.
   */
  offered?: readonly EventFilterField[] | undefined;
  /**
   * Opens the picker of the days the view shows, as a Date item below the list; no such item when absent.
   */
  onDateOpen?: (() => void) | undefined;
  onQueryChange: (query: EventFilterQuery) => void;
  query: EventFilterQuery;
}

// 🧩 Component

/** Renders the searchable tree of attributes to filter by, each expanding to its values; every ticked value narrows the calendar. */
export function FilterCascader(
  properties: Readonly<FilterCascaderProperties>,
): ReactNode {
  const {
    className,
    fields,
    offered = fields,
    onDateOpen,
    onQueryChange,
    query,
  } = properties;

  // 🪝 Hooks
  const { keepHiddenValues } = useQueryMenuTree();
  const { toTaggedIds } = useGroupStripItems();
  const { createFilterItems, isValue, toFilterQuery, toFilterValue } =
    useFilterCascader();
  const items = useMemo(
    () => createFilterItems(offered),
    [createFilterItems, offered],
  );
  const actions = useMemo(
    () =>
      onDateOpen === undefined
        ? []
        : [
            {
              icon: <CalendarDays aria-hidden="true" />,
              label: (
                <span className="flex flex-col">
                  Date
                  <span className="text-xs text-muted-foreground">
                    The days the view shows
                  </span>
                </span>
              ),
              onSelect: onDateOpen,
              value: "date",
            },
          ],
    [onDateOpen],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="filter-cascader"
    >
      <QueryCascader
        actions={actions}
        cascade={false}
        defaultExpanded={[TAG_PARENT_VALUE]}
        items={items}
        mode="tree"
        onValueChange={(next) => {
          const current = toFilterValue(fields, query);

          // A tag under several parents is one tag: a click on any of its rows ticks or clears them all.
          onQueryChange(
            toFilterQuery(
              toTaggedIds(keepHiddenValues(next, current, items), current),
              fields,
              query,
            ),
          );
        }}
        placeholder="Filter by..."
        selectable={isValue}
        value={toFilterValue(fields, query)}
        verb="Filter"
        branchTags
        multiple
        parentBoxes
      />
    </div>
  );
}
