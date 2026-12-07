import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { QueryCascader } from "../../../../controls/query-cascader/query-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../../controls/query-cascader/query-cascader.constants";

import type { FacetMenu } from "./query-strip-facet.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** A facet chip's name, menu and trigger. */
export interface QueryStripFacetProperties {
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
 * Renders a facet's chip as a button opening the strip's searchable tree, its tags ticked.
 */
export function QueryStripFacet(
  properties: Readonly<QueryStripFacetProperties>,
): ReactNode {
  const { label, menu, placeholder, trigger } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const many = menu.many === true;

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
          branchTags={many}
          cascade={false}
          defaultExpanded={menu.defaultExpanded}
          items={menu.items}
          mode="tree"
          onValueChange={menu.onValueChange}
          placeholder={placeholder}
          radio={!many}
          relationSelection={menu.relationSelection}
          selectable={menu.selectable}
          value={menu.value}
          verb={menu.verb}
          multiple
          parentBoxes
        />
      </PopoverContent>
    </Popover>
  );
}
