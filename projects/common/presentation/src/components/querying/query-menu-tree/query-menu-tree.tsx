import { useEffect, useRef as useReference, useState } from "react";

import { QueryOption } from "./components/query-option/query-option";
import { QuerySearch } from "./components/query-search/query-search";
import {
  listRows,
  nestRows,
  readKey,
  toggleValue,
} from "./query-menu-tree.utilities";

import type { QueryMenuNode, QueryMenuRow } from "./query-menu-tree.types";
import type { KeyboardEvent, ReactNode } from "react";

// 🔖 Type

/** The items, how they are picked, and what a pick changes. */
export interface QueryMenuTreeProperties {
  className?: string;
  items: readonly QueryMenuNode[];
  /**
   * What the search box is named by, for a screen reader.
   */
  label?: string;
  /**
   * Whether the options are still on their way.
   */
  loading?: boolean | undefined;
  /**
   * Whether several leaves can be picked, else one.
   */
  multiple: boolean;
  /**
   * Called with a lazy branch's value as it first opens.
   */
  onExpand?: ((value: string) => void) | undefined;
  onValueChange: (value: string[]) => void;
  value: readonly string[];
}

// 🧩 Component

/**
 * Renders a searchable tree of options: a press picks a leaf, or opens a branch.
 */
export function QueryMenuTree(
  properties: Readonly<QueryMenuTreeProperties>,
): ReactNode {
  const {
    className = "flex min-w-0 flex-col",
    items,
    label = "Search",
    loading,
    multiple,
    onExpand,
    onValueChange,
    value,
  } = properties;

  // 🪝 Hooks
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<readonly string[]>([]);
  // The row holding the tree's one tab stop, and the row to move focus to.
  const [active, setActive] = useState<string | undefined>();
  const [focusRequest, setFocusRequest] = useState<{ value: string }>();
  const treeReference = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  const rows = listRows(items, { open, query });
  const activeValue = rows.some((row) => row.node.value === active)
    ? active
    : rows[0]?.node.value;

  // 💪 Handlers
  const handlePress = (row: QueryMenuRow, isCheck = false): void => {
    if (isCheck || !row.isBranch) {
      onValueChange(
        multiple ? toggleValue(value, row.node.value) : [row.node.value],
      );

      return;
    }

    if (!row.isExpanded && row.node.lazy === true) {
      onExpand?.(row.node.value);
    }

    setOpen(toggleValue(open, row.node.value));
  };
  const moveTo = (next: string): void => {
    setActive(next);
    setFocusRequest({ value: next });
  };
  const handleKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    row: QueryMenuRow,
  ): void => {
    const action = readKey(event.key, rows, rows.indexOf(row));

    if (action === undefined) {
      return;
    }

    event.preventDefault();

    if (action.kind === "move") {
      moveTo(action.value);
    } else {
      handlePress(row, action.kind === "check");
    }
  };

  // ♻️ Lifecycle
  useEffect(() => {
    const found =
      treeReference.current?.querySelectorAll<HTMLElement>('[role="treeitem"]');

    [...(found ?? [])]
      .find((entry) => entry.dataset["value"] === focusRequest?.value)
      ?.focus();
  }, [focusRequest, treeReference]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-menu-tree"
    >
      <QuerySearch
        label={label}
        onArrowDown={() => {
          if (activeValue !== undefined) {
            moveTo(activeValue);
          }
        }}
        onChange={setQuery}
        query={query}
      />
      <div
        ref={treeReference}
        aria-multiselectable={multiple || undefined}
        className="max-h-[min(40rem,75vh)] overflow-y-auto p-1"
        role="tree"
        tabIndex={-1}
      >
        {rows.length === 0 ? (
          <p className="text-muted-foreground px-2 py-1.5 text-sm">
            {loading === true ? "Loading…" : "No results"}
          </p>
        ) : null}
        {nestRows(rows).map((nested) => (
          <QueryOption
            key={nested.row.node.value}
            nested={nested}
            tree={{
              active: activeValue,
              multiple,
              onCheck: (checked) => {
                handlePress(checked, true);
              },
              onFocus: setActive,
              onKeyDown: handleKeyDown,
              onPress: handlePress,
              picked: value,
            }}
          />
        ))}
      </div>
    </div>
  );
}
