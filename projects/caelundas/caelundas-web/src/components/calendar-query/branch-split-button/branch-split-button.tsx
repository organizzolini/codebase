import { ListChecks } from "lucide-react";

import {
  BUTTON_CLASS_NAME,
  BUTTON_LEVEL_CLASS_NAMES,
} from "./branch-split-button.constants";
import {
  keepPress,
  swallowPress,
  toSplitLabel,
  toSplitPressed,
} from "./branch-split-button.utilities";

import type { SplitLevel } from "./branch-split-button.types";
import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/** A parent row's split button: its name, how many of its leaves are picked, and its toggle. */
export interface BranchSplitButtonProperties {
  className?: string;
  disabled?: boolean | undefined;
  /**
   * Whether none, some or all of the tags beneath the parent are picked.
   */
  level: SplitLevel;
  /**
   * The parent's name, for the label and the tooltip.
   */
  name: string;
  onToggle: () => void;
  /**
   * How many tags lie beneath the parent, for the label.
   */
  total: number;
}

// 🧩 Component

/**
 * Renders the small button left of a parent's box that shows how much beneath the parent is picked, none, some or all, and picks or clears every tag beneath it.
 */
export function BranchSplitButton(
  properties: Readonly<BranchSplitButtonProperties>,
): ReactNode {
  const {
    className = "contents",
    disabled = false,
    level,
    name,
    onToggle,
    total,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const label = toSplitLabel(name, level, total);

  // 💪 Handlers
  const handleClick = (event: MouseEvent): void => {
    swallowPress(event);

    if (!disabled) {
      onToggle();
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="branch-split-button"
    >
      <button
        aria-label={label}
        aria-pressed={toSplitPressed(level)}
        className={`${BUTTON_CLASS_NAME} ${BUTTON_LEVEL_CLASS_NAMES[level]}`}
        data-slot="branch-split-button"
        data-state={level}
        disabled={disabled}
        onClick={handleClick}
        onMouseDown={swallowPress}
        onMouseUp={keepPress}
        onPointerDown={keepPress}
        onPointerUp={keepPress}
        tabIndex={-1}
        title={label}
        type="button"
      >
        <ListChecks
          aria-hidden="true"
          className="size-3.5"
        />
      </button>
    </div>
  );
}
