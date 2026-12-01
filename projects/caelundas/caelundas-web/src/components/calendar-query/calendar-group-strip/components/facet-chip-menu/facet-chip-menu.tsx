import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { QueryCascader } from "../../../query-cascader/query-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../query-cascader/query-cascader.constants";

import type { FacetMenu } from "./facet-chip-menu.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** A facet chip's name, menu and trigger. */
export interface FacetChipMenuProperties {
  label: string;
  menu: FacetMenu;
  /**
   * The search box's prompt, such as "Group by...".
   */
  placeholder: string;
  /**
   * The button that opens the menu.
   */
  trigger: ReactElement;
}

// 🧩 Component

/**
 * Renders a facet's chip as a button opening the strip's whole searchable tree, its chip's tags ticked, which several can be, and a branch's box ticking that tag alone, a split button beside it ticking every leaf beneath it.
 */
export function FacetChipMenu(
  properties: Readonly<FacetChipMenuProperties>,
): ReactNode {
  const { label, menu, placeholder, trigger } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const many = menu.onBranchName !== undefined;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Popover>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align="start"
        aria-label={`${label} tags`}
        className={FACET_POPOVER_CLASS_NAME}
      >
        <QueryCascader
          branchBoxes={many}
          branchSplit={many}
          cascade={false}
          defaultExpanded={menu.defaultExpanded}
          items={menu.items}
          mode="tree"
          onBranchName={menu.onBranchName}
          onValueChange={menu.onValueChange}
          placeholder={placeholder}
          radio={!many}
          selectable={menu.selectable}
          value={menu.value}
          multiple
        />
      </PopoverContent>
    </Popover>
  );
}
