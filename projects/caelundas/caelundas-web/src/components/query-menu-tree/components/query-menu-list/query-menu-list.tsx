import { useEffect, useRef as useReference } from "react";

import { QueryOption } from "./components/query-option/query-option";

import type { QueryMenuRow } from "../../hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.types";
import type { QueryMenuTreeModel } from "../../hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The rows, their model, and what a press or hover does. */
export interface QueryMenuListProperties {
  className?: string;
  /**
   * The value of the row the keyboard's highlight is on.
   */
  highlighted: string | undefined;
  model: QueryMenuTreeModel;
  multiple: boolean;
  onHighlight: (value: string) => void;
  onToggleBranch: (value: string) => void;
  rows: readonly QueryMenuRow[];
  /**
   * What each branch's ellipsis does with its tags: Group, Sort, Select or Filter.
   */
  verb?: string | undefined;
}

// 🧩 Component

/**
 * Renders a tree's rows in a scrolling list, keeping the highlighted row in view.
 */
export function QueryMenuList(
  properties: Readonly<QueryMenuListProperties>,
): ReactNode {
  const {
    className = "max-h-[min(40rem,75vh,max(8rem,calc(var(--available-height,100vh)-3rem)))] overflow-y-auto p-1",
    highlighted,
    model,
    multiple,
    onHighlight,
    onToggleBranch,
    rows,
    verb,
  } = properties;

  // 🪝 Hooks
  const listReference = useReference<HTMLDivElement>(null);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    const row = listReference.current?.querySelector(
      '[data-highlighted="true"]',
    );

    if (typeof row?.scrollIntoView === "function") {
      row.scrollIntoView({ block: "nearest" });
    }
  }, [highlighted, listReference]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={listReference}
      aria-multiselectable={multiple}
      className={className}
      data-testid="query-menu-list"
      role="tree"
    >
      {rows.length === 0 ? (
        <p className="text-muted-foreground px-2 py-1.5 text-sm">No results</p>
      ) : null}
      {rows.map((row) => (
        <QueryOption
          key={row.node.value}
          isHighlighted={row.node.value === highlighted}
          model={model.modelOf(row)}
          onHighlight={() => {
            onHighlight(row.node.value);
          }}
          onPress={() => {
            model.pressRow(row, () => {
              onToggleBranch(row.node.value);
            });
          }}
          onToggleOpen={() => {
            onToggleBranch(row.node.value);
          }}
          row={row}
          verb={verb}
        />
      ))}
    </div>
  );
}
