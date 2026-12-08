import { useGroupStripItems } from "../../../hooks/group-strip/use-group-strip-items/use-group-strip-items";
import { useFilterCascader } from "../../../hooks/query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader";
import { useQueryMenuTree } from "../../../hooks/query/use-query-menu-tree/use-query-menu-tree";
import { VALUE_SEPARATOR } from "../query-cascader/components/filter-cascader/filter-cascader.constants";
import { QueryCascader } from "../query-cascader/query-cascader";

import type { EventFilterField } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FilterEditorProps } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Value editor props; the value is a list of tag ids.
 */
export interface FilterTagEditorProperties extends FilterEditorProps {
  className?: string;
}

// 🧩 Component

/**
 * Renders the shared filter tree scoped to one tag field.
 */
export function FilterTagEditor(
  properties: Readonly<FilterTagEditorProperties>,
): ReactNode {
  const {
    autoFocusProps,
    cancel,
    className,
    commit,
    field,
    onValueChange,
    options,
    value,
  } = properties;

  // 🪝 Hooks
  const { createFilterItems, isValue, toPickedValues } = useFilterCascader();
  const { findAncestorValues, keepHiddenValues } = useQueryMenuTree();
  const { toTaggedIds } = useGroupStripItems();

  // 🏗 Setup
  const offered: EventFilterField = {
    id: field.id,
    label: field.label,
    options: field.options ?? options.items,
    ...(field.description === undefined
      ? {}
      : { description: field.description }),
    ...(field.icon === undefined ? {} : { icon: field.icon }),
    ...(field.selectable === undefined ? {} : { selectable: field.selectable }),
    type: "multiselect",
  };
  const items = createFilterItems([offered])[0]?.children ?? [];
  const selected: unknown[] = Array.isArray(value) ? value : [];
  const ids = selected.filter(
    (item): item is string => typeof item === "string",
  );
  const picked = toPickedValues(offered, ids);
  const expanded = [
    ...items.map((item) => item.value),
    ...findAncestorValues(items, picked),
    ...picked,
  ];

  // 💪 Handlers
  const handleChange = (next: string[]): void => {
    const values = toTaggedIds(
      keepHiddenValues(next, picked, items),
      picked,
    ).map((item) => item.slice(`${field.id}${VALUE_SEPARATOR}`.length));
    const result = [
      ...values,
      ...selected.filter((item) => typeof item !== "string"),
    ];
    onValueChange(result);
    commit(result, { close: false });
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="filter-tag-editor"
    >
      <QueryCascader
        cascade={false}
        defaultExpanded={expanded}
        inputProps={{
          ...autoFocusProps,
          "aria-label": `Search ${field.label}`,
          onKeyDown: (event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              cancel();
            }
          },
        }}
        items={items}
        mode="tree"
        onValueChange={handleChange}
        placeholder="Search..."
        selectable={isValue}
        value={picked}
        verb="Filter"
        branchTags
        multiple
        parentBoxes
      />
    </div>
  );
}
