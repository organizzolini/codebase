import { useState } from "react";

import { QueryMenuColumns } from "./components/query-menu-columns/query-menu-columns";
import { QueryMenuList } from "./components/query-menu-list/query-menu-list";
import { QueryMenuReason } from "./components/query-menu-reason/query-menu-reason";
import { QuerySearch } from "./components/query-search/query-search";
import { useMenuRows } from "./hooks/use-menu-rows/use-menu-rows";
import { useMenuValues } from "./hooks/use-menu-values/use-menu-values";
import { useQueryMenuColumns } from "./hooks/use-query-menu-columns/use-query-menu-columns";
import { useQueryMenuFocus } from "./hooks/use-query-menu-focus/use-query-menu-focus";
import { useQueryMenuHighlight } from "./hooks/use-query-menu-highlight/use-query-menu-highlight";
import { useQueryMenuOpen } from "./hooks/use-query-menu-open/use-query-menu-open";
import { useQueryMenuPicks } from "./hooks/use-query-menu-picks/use-query-menu-picks";
import { QUERY_MENU_CUT_REASON } from "./query-menu-tree.constants";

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
  /** Draws a branch's rows in a column beside it, one open in each. */
  columns?: boolean | undefined;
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
  /** The list of rows; it scrolls itself unless told otherwise. */
  listClassName?: string | undefined;
  /**
   * Whether several leaves can be picked, else one.
   */
  multiple: boolean;
  /**
   * Notes matches that share a name with the branch of each.
   */
  noteBranches?: boolean | undefined;
  onValueChange: (value: string[]) => void;
  /** Typing highlights the first match, so Enter picks it. */
  pickOnEnter?: boolean | undefined;
  /** What the empty search box says, else "Search…". */
  placeholder?: string | undefined;
  /** Opens the branches leading to a pick on mount. */
  revealPicks?: boolean | undefined;
  value: readonly string[];
}

// 🧩 Component

/**
 * Renders a searchable tree of options: a press picks or runs a leaf, or opens a branch.
 */
export function QueryMenuTree(
  properties: Readonly<QueryMenuTreeProperties>,
): ReactNode {
  const {
    className = "flex min-w-0 flex-col",
    columns = false,
    items,
    label = "Search",
    limit,
    multiple,
    onValueChange,
    placeholder,
    revealPicks = false,
    value,
  } = properties;

  // 🪝 Hooks
  const { canPick, hasBox } = useMenuValues();
  const { listRows } = useMenuRows();
  const [query, setQuery] = useState("");
  // A tree has no columns to open, so its items are not walked for them.
  // Ticks are many, so none of them says which branch to open.
  const drilled = useQueryMenuColumns(
    columns ? items : [],
    multiple ? [] : value,
  );
  const branches = useQueryMenuOpen(items, revealPicks ? value : []);
  const { open, toggle } = columns ? drilled : branches;
  // A search lists its matches in one column.
  const isColumns = columns && query.trim() === "";
  const { isCut, rows } = listRows(items, {
    noteBranches: properties.noteBranches,
    open,
    query,
  });
  const { activeKey, enterColumns, followKey, setActive, treeReference } =
    useQueryMenuFocus(rows, isColumns);

  // 🏗 Setup
  const picks = useQueryMenuPicks(rows, {
    limit,
    multiple,
    onValueChange,
    value,
  });

  // 💪 Handlers
  const handlePress = (row: QueryMenuRow, isCheck = false): void => {
    if (picks.isBlocked(row)) {
      return;
    }

    if (row.isBranch && !(isCheck && hasBox(row.node, multiple))) {
      toggle(row);
    } else if (canPick(row.node)) {
      picks.pick(row);
    } else {
      row.node.onPress?.();
    }
  };
  const search = useQueryMenuHighlight(rows, {
    isCapped: picks.isCapped,
    leads: properties.pickOnEnter === true && query.trim() !== "",
    onMove: setActive,
    onPress: handlePress,
  });
  const tree = {
    active: activeKey,
    columns,
    highlighted: search.highlighted,
    idPrefix: search.idPrefix,
    isBlocked: picks.isBlocked,
    isCapped: picks.isCapped,
    multiple,
    onCheck: (checked: QueryMenuRow) => {
      handlePress(checked, true);
    },
    onFocus: search.onRowFocus,
    onKeyDown: (event: KeyboardEvent<HTMLElement>, row: QueryMenuRow) => {
      followKey(event, row, handlePress);
    },
    onPress: handlePress,
    picked: value,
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
        onKeyDown={isColumns ? enterColumns : search.onKeyDown}
        placeholder={placeholder}
        query={query}
      />
      <QueryMenuReason
        reason={[picks.reason, isCut && QUERY_MENU_CUT_REASON]
          .filter(Boolean)
          .join(" ")}
      />
      {isColumns ? (
        <QueryMenuColumns
          rows={rows}
          tree={tree}
          treeReference={treeReference}
        />
      ) : (
        <QueryMenuList
          className={properties.listClassName}
          rows={rows}
          tree={tree}
          treeReference={treeReference}
        />
      )}
    </div>
  );
}
