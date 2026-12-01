import { useRef as useReference, useState } from "react";

import { Cascader } from "@codebase/presentation";

import { useScrollExpandedToTop } from "../../../hooks/use-tag-picker/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top";

import { QueryCascaderPanel } from "./components/query-cascader-panel/query-cascader-panel";
import {
  createPressHandlers,
  toPickModel,
  toRowItems,
  toRowLabel,
  toSharedProperties,
} from "./query-cascader-press.utilities";
import {
  closeParentOnLeft,
  listOpenBranches,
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
   * Whether a branch's box is its own tag, with a split button left of it that picks or clears every leaf beneath it apart from the box; only with `branchBoxes`.
   */
  branchSplit?: boolean;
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
   * Called with a branch's value when its name, not its box, is pressed, in place of ticking or clearing it.
   */
  onBranchName?: ((value: string) => void) | undefined;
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
    branchSplit,
    multiple = false,
    cascade = multiple,
    className,
    defaultExpanded,
    expanded,
    items,
    mode = "tree",
    onBranchName,
    onExpandedChange,
    onValueChange,
    panels,
    placeholder,
    selectable,
    value,
  } = properties;

  // 🪝 Hooks
  const [query, setQuery] = useState("");
  const { reference } = useScrollExpandedToTop();
  // Whether the last press landed on a row's name rather than its box; keys count as a box.
  const pressedName = useReference(false);
  // A tree keeps its open branches here, so Left can close a parent.
  const [open, setOpen] = useState<readonly string[]>(() =>
    listOpenBranches(expanded, defaultExpanded),
  );

  // 🏗 Setup
  const model = toPickModel(items, {
    branchBoxes,
    branchSplit,
    cascade,
    selectable,
    value,
  });
  const rows = toRowItems(items, model, properties);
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
  const { handlePress, handleValueChange } = createPressHandlers({
    items,
    model,
    onBranchName,
    onValueChange,
    pressed: pressedName,
  });
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    pressedName.current = false;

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
      onClickCapture={handlePress}
      onKeyDownCapture={handleKeyDown}
      onMouseDownCapture={handlePress}
    >
      {multiple ? (
        <Cascader
          {...shared}
          actions={[...actions]}
          cascade={cascade}
          items={rows}
          mode={mode}
          onValueChange={handleValueChange}
          renderLabel={toRowLabel(model)}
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
