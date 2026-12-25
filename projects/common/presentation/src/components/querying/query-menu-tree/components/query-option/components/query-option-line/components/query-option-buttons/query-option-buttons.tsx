import { Button } from "../../../../../../../../ui/button";
import { ButtonGroup } from "../../../../../../../../ui/button-group";

import type { QueryMenuButtonsInput } from "../../../../../../query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The choices and the one picked. */
export interface QueryOptionButtonsProperties {
  className?: string | undefined;
  input: QueryMenuButtonsInput;
}

// 🧩 Component

/**
 * Renders one button per choice, the picked one filled.
 */
export function QueryOptionButtons(
  properties: Readonly<QueryOptionButtonsProperties>,
): ReactNode {
  const { className = "contents", input } = properties;
  const { label, onValueChange, options, value } = input;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-buttons"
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
            {option.icon === undefined ? null : (
              <span aria-hidden="true">{option.icon}</span>
            )}
            {option.label}
          </Button>
        ))}
      </ButtonGroup>
    </div>
  );
}
