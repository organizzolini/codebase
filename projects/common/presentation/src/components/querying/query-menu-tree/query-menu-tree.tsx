import { useEffect, useRef as useReference, useState } from "react";

import { QueryMenuList } from "./components/query-menu-list/query-menu-list";
import { QuerySearch } from "./components/query-search/query-search";
import { useQueryMenuOpen } from "./hooks/use-query-menu-open/use-query-menu-open";
import { useQueryMenuPicks } from "./hooks/use-query-menu-picks/use-query-menu-picks";
import {
  hasBox,
  joinReasons,
  listRows,
  readKey,
} from "./query-menu-tree.utilities";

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
  /** Focuses the search box on mount. */
  focusSearch?: boolean | undefined;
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
  /** What the empty search box says, else "Search…". */
  placeholder?: string | undefined;
  /**
   * The picks ellipsis menus read and edit, when not the tree's own.
   */
  relations?:
    | undefined
    | {
        onValueChange: (value: string[]) => void;
        value: readonly string[];
      };
  /**
   * Said in place of "No results", as while options are on their way.
   */
  status?: string | undefined;
  value: readonly string[];
  /**
   * Gives branches an ellipsis menu; what it does with picks, as "Filter".
   */
  verb?: string | undefined;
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
    placeholder,
    relations,
    status,
    value,
    verb,
  } = properties;

  // 🪝 Hooks
  const [query, setQuery] = useState("");
  const { open: openKeys, toggle } = useQueryMenuOpen(items, onExpand);
  // The row holding the tree's one tab stop, and the row to move focus to.
  const [active, setActive] = useState<string | undefined>();
  const [focusRequest, setFocusRequest] = useState<{ key: string }>();
  const treeReference = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  const { isCut, rows } = listRows(items, { open: openKeys, query });
  const activeKey = rows.some((row) => row.key === active)
    ? active
    : rows[0]?.key;
  const picks = useQueryMenuPicks(rows, {
    limit,
    multiple,
    onValueChange,
    relations,
    value,
    verb,
  });

  // 💪 Handlers
  const handlePress = (row: QueryMenuRow, isCheck = false): void => {
    if (picks.isBlocked(row)) {
      return;
    }

    if (row.isBranch && !(isCheck && hasBox(row.node, multiple))) {
      toggle(row);
    } else if (row.node.input === undefined) {
      picks.pick(row);
    }
  };
  const moveTo = (next: string): void => {
    setActive(next);
    setFocusRequest({ key: next });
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
      moveTo(action.key);
    } else {
      handlePress(row, action.kind === "check");
    }
  };

  // ♻️ Lifecycle
  useEffect(() => {
    const found =
      treeReference.current?.querySelectorAll<HTMLElement>('[role="treeitem"]');

    [...(found ?? [])]
      .find((entry) => entry.dataset["key"] === focusRequest?.key)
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
        focusSearch={properties.focusSearch}
        label={label}
        onArrowDown={() => {
          if (activeKey !== undefined) {
            moveTo(activeKey);
          }
        }}
        onChange={setQuery}
        placeholder={placeholder}
        query={query}
      />
      <QueryMenuList
        reason={joinReasons(picks.reason, isCut)}
        rows={rows}
        status={status}
        tree={{
          active: activeKey,
          ellipsis: picks.ellipsis,
          isBlocked: picks.isBlocked,
          isCapped: picks.isCapped,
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
