import { useState } from "react";

import { useQueryMenuTree } from "../../../../../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree";
import { QueryMenuSearchBar } from "../query-menu-search-bar/query-menu-search-bar";

import { QueryOption } from "./components/query-option/query-option";

import type { QueryMenuTreeContext } from "../../../../../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree.types";
import type { CascaderNode } from "@codebase/presentation";
import type { KeyboardEvent, ReactNode } from "react";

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
    items,
    label,
    multiple = true,
    placeholder,
    ...context
  } = properties;

  // 🪝 Hooks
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
    } else if (row !== undefined) {
      model.pressRow(row, () => {
        toggleBranch(value);
      });
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-menu-tree"
    >
      <QueryMenuSearchBar
        {...(label === undefined ? {} : { label })}
        onKeyDown={handleKeyDown}
        onValueChange={setQuery}
        {...(placeholder === undefined ? {} : { placeholder })}
        value={query}
      />
      <div
        aria-multiselectable={multiple}
        className="max-h-[min(40rem,75vh)] overflow-y-auto p-1"
        role="tree"
      >
        {rows.length === 0 ? (
          <p className="text-muted-foreground px-2 py-1.5 text-sm">
            No results
          </p>
        ) : null}
        {rows.map((row) => (
          <QueryOption
            key={row.node.value}
            isHighlighted={row.node.value === highlighted}
            model={model.modelOf(row)}
            onHighlight={() => {
              setHighlighted(row.node.value);
            }}
            onPress={() => {
              model.pressRow(row, () => {
                toggleBranch(row.node.value);
              });
            }}
            onToggleOpen={() => {
              toggleBranch(row.node.value);
            }}
            row={row}
            verb={context.verb}
          />
        ))}
      </div>
    </div>
  );
}
