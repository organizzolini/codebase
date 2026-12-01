import { ListChecks } from "lucide-react";

import {
  BUTTON_CLASS_NAME,
  BUTTON_ON_CLASS_NAME,
} from "./branch-split-button.constants";
import {
  keepPress,
  swallowPress,
  toSplitLabel,
} from "./branch-split-button.utilities";

import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/** A parent row's split button: its name, whether its leaves are all picked, and its toggle. */
export interface BranchSplitButtonProperties {
  /**
   * Whether every tag beneath the parent is picked.
   */
  active: boolean;
  className?: string;
  disabled?: boolean | undefined;
  /**
   * The parent's name, for the label and the tooltip.
   */
  name: string;
  onToggle: () => void;
}

// 🧩 Component

/**
 * Renders the small button left of a parent's box that picks or clears every tag beneath the parent, whatever the parent's own box says.
 */
export function BranchSplitButton(
  properties: Readonly<BranchSplitButtonProperties>,
): ReactNode {
  const {
    active,
    className = "contents",
    disabled = false,
    name,
    onToggle,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const label = toSplitLabel(name, active);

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
        aria-pressed={active}
        className={`${BUTTON_CLASS_NAME} ${active ? BUTTON_ON_CLASS_NAME : ""}`}
        data-slot="branch-split-button"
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
