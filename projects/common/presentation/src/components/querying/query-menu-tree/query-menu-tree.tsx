import { useEffect, useRef as useReference, useState } from "react";

import { QueryMenuList } from "./components/query-menu-list/query-menu-list";
import { QuerySearch } from "./components/query-search/query-search";
import { listRows, readKey, toggleValue } from "./query-menu-tree.utilities";

import type {
  QueryMenuLimit,
  QueryMenuNode,
  QueryMenuRow,
} from "./query-menu-tree.types";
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
   * Disables the leaves that would pass a cap.
   */
  limit?: QueryMenuLimit | undefined;
  /**
   * Whether several leaves can be picked, else one.
   */
  multiple: boolean;
  /**
   * Called with a lazy branch's value as it first opens.
   */
  onExpand?: ((value: string) => void) | undefined;
  onValueChange: (value: string[]) => void;
  /**
   * Said in place of "No results", as while options are on their way.
   */
  status?: string | undefined;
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
    limit,
    multiple,
    onExpand,
    onValueChange,
    status,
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

  const isBlocked = (row: QueryMenuRow): boolean =>
    !row.isBranch &&
    !value.includes(row.node.value) &&
    limit?.blocks(row.node.value) === true;
  const blocked = rows.some((row) => isBlocked(row)) ? limit : undefined;

  // 💪 Handlers
  const handlePress = (row: QueryMenuRow, isCheck = false): void => {
    if (isBlocked(row)) {
      return;
    }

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
      <QueryMenuList
        reason={blocked?.reason}
        rows={rows}
        status={status}
        tree={{
          active: activeValue,
          isBlocked,
          multiple,
          onCheck: (checked) => {
            handlePress(checked, true);
          },
          onFocus: setActive,
          onKeyDown: handleKeyDown,
          onPress: handlePress,
          picked: value,
        }}
        treeReference={treeReference}
      />
    </div>
  );
}
