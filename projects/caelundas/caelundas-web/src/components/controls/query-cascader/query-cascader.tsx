import { useState } from "react";

import { Cascader } from "@codebase/presentation";

import { useQueryCascaderKeys } from "../../../hooks/query/use-query-cascader/hooks/use-query-cascader-keys/use-query-cascader-keys";
import { useQueryCascaderPress } from "../../../hooks/query/use-query-cascader/hooks/use-query-cascader-press/use-query-cascader-press";
import { useQueryCascader } from "../../../hooks/query/use-query-cascader/use-query-cascader";
import { useScrollExpandedToTop } from "../../../hooks/tags/use-scroll-expanded-to-top/use-scroll-expanded-to-top";

import { QueryCascaderPanel } from "./components/query-cascader-panel/query-cascader-panel";

import type { QueryCascaderPanelProperties } from "./components/query-cascader-panel/query-cascader-panel";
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
   * Whether branches above rows that can be picked get a box that picks all, ticked, partly or empty; with several picks.
   */
  branchBoxes?: boolean;
  /**
   * Whether a branch box is its own tag, never its leaves; needs `branchBoxes`.
   */
  branchTags?: boolean;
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
  inputProps?: QueryCascaderPanelProperties["inputProps"];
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
  /**
   * Whether parents get a box that picks or shows beneath; a press elsewhere only opens; with several picks.
   */
  parentBoxes?: boolean;
  placeholder: string;
  /**
   * Whether rows draw round radios in place of boxes, for a list picking one row; only when several can be picked.
   */
  radio?: boolean;
  /** Selection used by branch actions when individual rows pick only one item. */
  relationSelection?:
    | undefined
    | { onValueChange: (value: string[]) => void; value: readonly string[] };
  /** Which rows can be picked; others open their branch when pressed. */
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  value: readonly string[];
  /**
   * What each branch's ellipsis menu does with the tags it takes, such as Group; no menu when absent.
   */
  verb?: string | undefined;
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
    branchTags,
    multiple = false,
    cascade = multiple,
    className,
    defaultExpanded,
    expanded,
    inputProps,
    items,
    mode = "tree",
    onExpandedChange,
    onValueChange,
    panels,
    parentBoxes,
    placeholder,
    selectable,
    value,
  } = properties;

  // 🪝 Hooks
  const [query, setQuery] = useState("");
  const { reference } = useScrollExpandedToTop();
  const { listOpenBranches } = useQueryCascader();
  const { closeParentOnLeft } = useQueryCascaderKeys();
  const { createPressHandlers, toPickModel, toRowItems, toSharedProperties } =
    useQueryCascaderPress();
  // A tree keeps its open branches here, so Left can close a parent.
  const [open, setOpen] = useState<readonly string[]>(() =>
    listOpenBranches(expanded, defaultExpanded),
  );

  // 🏗 Setup
  const model = toPickModel(items, {
    branchBoxes,
    branchTags,
    cascade,
    parentBoxes,
    selectable,
    value,
  });
  const rows = toRowItems(items, model, properties);
  const panel = (
    <QueryCascaderPanel
      inputProps={inputProps}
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
  const shared = toSharedProperties({
    current,
    defaultExpanded,
    expanded,
    indicator: multiple,
    mode,
    onExpandedChange,
    query,
    setQuery,
    update,
  });

  // 💪 Handlers
  const { handleValueChange } = createPressHandlers({
    items,
    model,
    onValueChange,
    parentBoxes,
    value,
  });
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
          items={rows}
          mode={mode}
          onValueChange={handleValueChange}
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
