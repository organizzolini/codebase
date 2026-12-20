import { useRef as useReference, useState } from "react";

import { QueryMenuList } from "./components/query-menu-list/query-menu-list";
import { QueryMenuSearchBar } from "./components/query-menu-search-bar/query-menu-search-bar";
import { useQueryMenuTree } from "./hooks/use-query-menu-tree/use-query-menu-tree";

import type { QueryMenuTreeContext } from "./hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { CascaderNode } from "@codebase/presentation";
import type { KeyboardEvent, ReactNode, Ref as Reference } from "react";

// 🔖 Type

/** The items, how they are picked, and what a pick changes. */
export interface QueryMenuTreeProperties extends Omit<
  QueryMenuTreeContext,
  "cascade" | "multiple"
> {
  cascade?: boolean;
  className?: string;
  /**
   * Values of the branches open at first.
   */
  defaultExpanded?: readonly string[] | undefined;
  /**
   * Reaches the search box, such as to focus it when a submenu opens by key.
   */
  inputRef?: Reference<HTMLInputElement> | undefined;
  items: readonly CascaderNode[];
  /**
   * What the search box is named by, for a screen reader.
   */
  label?: string;
  /**
   * Whether several rows can be picked, else one.
   */
  multiple?: boolean;
  placeholder?: string;
}

// 🧩 Component

/**
 * Renders a searchable tree of options, opened and closed by a caret or the keys, picked by a press or Enter.
 */
export function QueryMenuTree(
  properties: Readonly<QueryMenuTreeProperties>,
): ReactNode {
  const {
    cascade = false,
    className = "flex min-w-0 flex-col",
    defaultExpanded,
    inputRef: inputReference,
    items,
    label,
    multiple = true,
    placeholder,
    ...context
  } = properties;

  // 🪝 Hooks
  const treeReference = useReference<HTMLDivElement>(null);
  const tree = useQueryMenuTree();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<readonly string[]>(() =>
    tree.listOpenBranches(undefined, defaultExpanded),
  );
  const [highlighted, setHighlighted] = useState<string | undefined>();

  // 🏗 Setup
  const model = tree.createTreeModel(items, { ...context, cascade, multiple });
  const rows = tree.listRows(items, { keep: model.keep, open, query });

  // 💪 Handlers
  const toggleBranch = (value: string): void => {
    setOpen((previous) => tree.toggleOpen(previous, value));
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    const action = tree.readKey(event.key, {
      highlighted,
      items,
      open,
      query,
      rows,
    });

    if (action === undefined) {
      return;
    }

    event.preventDefault();

    if (action.kind === "highlight") {
      setHighlighted(action.value);
    } else if (action.kind === "close") {
      setOpen((previous) =>
        previous.filter((entry) => entry !== action.parent),
      );
      setHighlighted(action.parent);
    } else {
      pressKey(action.kind, action.value);
    }
  };
  const pressKey = (kind: "open" | "press", value: string): void => {
    const row = rows.find((entry) => entry.node.value === value);

    if (kind === "open") {
      toggleBranch(value);
      return;
    }

    const link = treeReference.current?.querySelector(
      'a[data-highlighted="true"]',
    );

    if (link instanceof HTMLAnchorElement) {
      link.click();
    } else if (row !== undefined) {
      model.pressRow(row, () => {
        toggleBranch(value);
      });
    }
  };

  // The first match is the highlight as soon as the search changes.
  const handleQueryChange = (next: string): void => {
    setQuery(next);
    setHighlighted(
      tree.findNextRow(
        tree.listRows(items, { keep: model.keep, open, query: next }),
        undefined,
        1,
      ),
    );
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={treeReference}
      className={className}
      data-testid="query-menu-tree"
    >
      <QueryMenuSearchBar
        inputRef={inputReference}
        {...(label === undefined ? {} : { label })}
        onKeyDown={handleKeyDown}
        onValueChange={handleQueryChange}
        {...(placeholder === undefined ? {} : { placeholder })}
        value={query}
      />
      <QueryMenuList
        highlighted={highlighted}
        model={model}
        multiple={multiple}
        onHighlight={setHighlighted}
        onToggleBranch={toggleBranch}
        rows={rows}
        verb={context.verb}
      />
    </div>
  );
}
