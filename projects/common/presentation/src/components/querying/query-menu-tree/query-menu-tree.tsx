import { useState } from "react";

import { QueryMenuList } from "./components/query-menu-list/query-menu-list";
import { QuerySearch } from "./components/query-search/query-search";
import { useQueryMenuFocus } from "./hooks/use-query-menu-focus/use-query-menu-focus";
import { useQueryMenuHighlight } from "./hooks/use-query-menu-highlight/use-query-menu-highlight";
import { useQueryMenuOpen } from "./hooks/use-query-menu-open/use-query-menu-open";
import { useQueryMenuPicks } from "./hooks/use-query-menu-picks/use-query-menu-picks";
import { QUERY_MENU_CUT_REASON } from "./query-menu-tree.constants";
import {
  hasBox,
  listPickedBranches,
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
   * Notes matches that share a name with the branch of each.
   */
  noteBranches?: boolean | undefined;
  /**
   * Called with a lazy branch's value as it first opens.
   */
  onExpand?: ((value: string) => void) | undefined;
  onValueChange: (value: string[]) => void;
  /** Typing highlights the first match, so Enter picks it. */
  pickOnEnter?: boolean | undefined;
  /** What the empty search box says, else "Search…". */
  placeholder?: string | undefined;
  /** Whether no branch has an ellipsis menu, whatever the verb. */
  plain?: boolean | undefined;
  /**
   * The picks ellipsis menus read and edit, when not the tree's own.
   */
  relations?:
    | undefined
    | {
        onValueChange: (value: string[]) => void;
        value: readonly string[];
      };
  /** Opens the branches leading to a pick on mount. */
  revealPicks?: boolean | undefined;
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
  const { open: openKeys, toggle } = useQueryMenuOpen(
    items,
    onExpand,
    properties.revealPicks === true ? listPickedBranches(items, value) : [],
  );
  const { isCut, rows } = listRows(items, {
    noteBranches: properties.noteBranches,
    open: openKeys,
    query,
  });
  const { activeKey, moveTo, setActive, treeReference } =
    useQueryMenuFocus(rows);

  // 🏗 Setup
  const picks = useQueryMenuPicks(rows, {
    limit,
    multiple,
    onValueChange,
    relations,
    value,
    verb: properties.plain === true ? undefined : verb,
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
  const search = useQueryMenuHighlight(rows, {
    isCapped: picks.isCapped,
    leads: properties.pickOnEnter === true && query.trim() !== "",
    onMove: setActive,
    onPress: handlePress,
  });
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

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-menu-tree"
    >
      <QuerySearch
        activeId={search.activeId}
        focusSearch={properties.focusSearch}
        label={label}
        listId={search.idPrefix}
        onChange={(next) => {
          search.clear();
          setQuery(next);
        }}
        onKeyDown={search.onKeyDown}
        placeholder={placeholder}
        query={query}
      />
      <QueryMenuList
        reason={[picks.reason, isCut && QUERY_MENU_CUT_REASON]
          .filter(Boolean)
          .join(" ")}
        rows={rows}
        status={status}
        tree={{
          active: activeKey,
          ellipsis: picks.ellipsis,
          highlighted: search.highlighted,
          idPrefix: search.idPrefix,
          isBlocked: picks.isBlocked,
          isCapped: picks.isCapped,
          multiple,
          onCheck: (checked) => {
            handlePress(checked, true);
          },
          onFocus: search.onRowFocus,
          onKeyDown: handleKeyDown,
          onPress: handlePress,
          picked: value,
        }}
        treeReference={treeReference}
      />
    </div>
  );
}
