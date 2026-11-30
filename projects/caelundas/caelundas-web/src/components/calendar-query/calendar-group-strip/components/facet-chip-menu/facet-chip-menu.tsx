import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { QueryCascader } from "../../../query-cascader/query-cascader";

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
 * Renders a facet's chip as a button opening the strip's whole searchable tree, one row picked, which replaces the chip's.
 */
export function FacetChipMenu(
  properties: Readonly<FacetChipMenuProperties>,
): ReactNode {
  const { label, menu, placeholder, trigger } = properties;

  // 🪝 Hooks

  // 🏗 Setup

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
        className="w-80 max-w-[90vw] p-0"
      >
        <QueryCascader
          cascade={false}
          defaultExpanded={menu.defaultExpanded}
          items={menu.items}
          mode="tree"
          onValueChange={menu.onValueChange}
          placeholder={placeholder}
          selectable={menu.selectable}
          value={menu.value}
          multiple
          radio
        />
      </PopoverContent>
    </Popover>
  );
}
