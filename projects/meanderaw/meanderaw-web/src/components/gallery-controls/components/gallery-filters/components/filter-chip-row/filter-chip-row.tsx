import {
  ButtonGroup,
  FilterChip,
  flattenFilterRules,
  useFilterState,
} from "@codebase/presentation";

import { STRIP_CLASS } from "../../../gallery-segment/gallery-segment.constants";

import type { GalleryFilterValue } from "../../../../gallery-controls.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the chip row accepts: its label and its leading control.
 */
export interface FilterChipRowProperties {
  children?: ReactNode;
  className?: string;
  label: string;
}

// 🧩 Component

/**
 * Draws the button group of the filters: what leads it, then a chip for each rule of the tree, nested ones too.
 */
export function FilterChipRow(
  properties: Readonly<FilterChipRowProperties>,
): ReactNode {
  const { children, className, label } = properties;

  // 🪝 Hooks
  const { query } = useFilterState<GalleryFilterValue>();

  // 🏗 Setup
  const rules = flattenFilterRules(query);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="filter-chip-row"
    >
      <ButtonGroup
        aria-label={label}
        className={STRIP_CLASS}
      >
        {children}
        {rules.map((rule, index) => (
          <FilterChip
            key={rule.id}
            index={index}
            rule={rule}
          />
        ))}
      </ButtonGroup>
    </div>
  );
}
