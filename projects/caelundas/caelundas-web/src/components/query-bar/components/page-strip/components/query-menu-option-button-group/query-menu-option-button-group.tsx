import { Button, ButtonGroup } from "@codebase/presentation";

import type { QueryMenuOptionChoice } from "./query-menu-option-button-group.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The choices, the one picked, and what a pick does. */
export interface QueryMenuOptionButtonGroupProperties {
  className?: string;
  /**
   * What the group is named by, for a screen reader.
   */
  label: string;
  onValueChange: (value: string) => void;
  options: readonly QueryMenuOptionChoice[];
  value: string;
}

// 🧩 Component

/**
 * Renders a menu option as a row of buttons, one per choice, the picked one filled.
 */
export function QueryMenuOptionButtonGroup(
  properties: Readonly<QueryMenuOptionButtonGroupProperties>,
): ReactNode {
  const { className, label, onValueChange, options, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-menu-option-button-group"
    >
      <ButtonGroup aria-label={label}>
        {options.map((option) => (
          <Button
            key={option.value}
            aria-pressed={option.value === value}
            onClick={() => {
              onValueChange(option.value);
            }}
            size="sm"
            variant={option.value === value ? "default" : "outline"}
          >
            {option.label}
          </Button>
        ))}
      </ButtonGroup>
    </div>
  );
}
