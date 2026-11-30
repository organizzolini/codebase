import { useState } from "react";

import { Cascader } from "@codebase/presentation";

import { useScrollExpandedToTop } from "../../../hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top";

import { QueryCascaderPanel } from "./components/query-cascader-panel/query-cascader-panel";
import { LABELS, NOTHING } from "./query-cascader.constants";
import {
  closeParentOnLeft,
  createPickModel,
  listOpenBranches,
  resolveExpansion,
  resolveSelectable,
  toRows,
} from "./query-cascader.utilities";

import type { CascaderActionItem, CascaderNode } from "@codebase/presentation";
import type { KeyboardEvent, ReactNode } from "react";

// 🔖 Type

/** Nested choices, picked ones, search prompt, and change handler. */
export interface QueryCascaderProperties {
  /**
   * Commands pinned below the list, such as opening a panel of settings.
   */
  actions?: readonly CascaderActionItem[];
  /**
   * Whether every branch above rows that can be picked has a box that picks or clears them all, ticked, partly or empty, and is never a pick itself; only when several can be picked.
   */
  branchBoxes?: boolean;
  /**
   * Whether ticking a branch ticks everything beneath it, as picking several does by default; only when several can be picked.
   */
  cascade?: boolean;
  className?: string;
  /**
   * Values of the branches open at first; only as a tree.
   */
  defaultExpanded?: readonly string[] | undefined;
  /**
   * Values of the branches open, when the parent keeps them; only as a tree.
   */
  expanded?: readonly string[];
  items: readonly CascaderNode[];
  /**
   * Whether branches open beneath their parent, as a tree, or in columns to the right; a tree when absent.
   */
  mode?: "columns" | "drill" | "tree";
  /**
   * Whether several can be picked, with a branch ticking all beneath it; one when absent.
   */
  multiple?: boolean;
  /**
   * Called with the branches open after one opens or closes.
   */
  onExpandedChange?: (expanded: string[]) => void;
  onValueChange: (value: string[]) => void;
  /**
   * Content drawn in place of the list when a branch is opened, by the branch's value; only when drilling.
   */
  panels?: Readonly<Record<string, ReactNode>>;
  placeholder: string;
  /**
   * Whether rows draw round radios in place of boxes, for a list picking one row; only when several can be picked.
   */
  radio?: boolean;
  /** Which rows can be picked; others open their branch when pressed. */
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  value: readonly string[];
}

// 🧩 Component

/**
 * Renders the nested, searchable list that the View, Group, Sort and Filter menus pick from, drawn inline in whatever opens it.
 */
export function QueryCascader(
  properties: Readonly<QueryCascaderProperties>,
): ReactNode {
  const {
    actions = [],
    branchBoxes,
    multiple = false,
    cascade = multiple,
    className,
    defaultExpanded,
    expanded,
    items,
    mode = "tree",
    onExpandedChange,
    onValueChange,
    panels,
    placeholder,
    radio,
    selectable,
    value,
  } = properties;

  // 🪝 Hooks
  const [query, setQuery] = useState("");
  const { reference } = useScrollExpandedToTop();
  // A tree keeps its open branches here, so Left can close a parent.
  const [open, setOpen] = useState<readonly string[]>(() =>
    listOpenBranches(expanded, defaultExpanded),
  );

  // 🏗 Setup
  const selection = resolveSelectable(cascade, selectable);
  const isOffered = (node: CascaderNode): boolean =>
    typeof selection === "function"
      ? selection(node)
      : selection === "any" || (node.children ?? []).length === 0;
  // A branch with every row beneath it ticked shows ticked, whatever else it says.
  const model = createPickModel(items, {
    branchBoxes,
    canPick: isOffered,
    selection,
    value,
  });
  const panel = (
    <QueryCascaderPanel
      mode={mode}
      panels={panels}
      placeholder={placeholder}
    />
  );
  const current = listOpenBranches(expanded, open);
  const update = (next: string[]): void => {
    setOpen(next);
    onExpandedChange?.(next);
  };
  const expansion = resolveExpansion(mode, {
    current,
    defaultExpanded,
    expanded,
    onExpandedChange,
    update,
  });
  const shared = {
    ...expansion,
    indicator: multiple,
    inline: true,
    inputValue: query,
    labels: LABELS,
    maxHeight: 288,
    onInputValueChange: setQuery,
    onOpenChange: NOTHING,
    open: true,
    searchScope: "deep",
  } as const;

  // 💪 Handlers
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (mode === "tree") {
      closeParentOnLeft(event, { current, items, update });
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={reference}
      className={className}
      data-testid="query-cascader"
      onKeyDownCapture={handleKeyDown}
    >
      {multiple ? (
        <Cascader
          {...shared}
          actions={[...actions]}
          cascade={cascade}
          items={toRows(items, radio)}
          mode={mode}
          onValueChange={(next) => {
            onValueChange(model.settle(next));
          }}
          selectable={model.selectable}
          value={model.shown}
          multiple
        >
          {panel}
        </Cascader>
      ) : (
        <Cascader
          {...shared}
          actions={[...actions]}
          items={[...items]}
          mode={mode}
          onValueChange={(next) => {
            onValueChange([next]);
          }}
          value={value[0] ?? ""}
        >
          {panel}
        </Cascader>
      )}
    </div>
  );
}
