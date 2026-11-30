import { EllipsisVertical } from "lucide-react";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  FilterRuleMenuItems,
} from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the menu is named for, the rule it acts on, and what a press moves.
 */
export interface FilterFieldKebabProperties {
  label: string;
  onPress: () => void;
  required: boolean;
  ruleId: string;
}

// 🧩 Component

/**
 * Renders the chip's ellipsis menu of rule actions: keep only, fold, move, remove.
 */
export function FilterFieldKebab(
  properties: Readonly<FilterFieldKebabProperties>,
): ReactNode {
  const { label, onPress, required, ruleId } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label={label}
            className="w-5 bg-background dark:bg-input/30"
            onPointerDown={onPress}
            size="icon-sm"
            variant="outline"
          />
        }
      >
        <EllipsisVertical aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <FilterRuleMenuItems
          required={required}
          ruleId={ruleId}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
