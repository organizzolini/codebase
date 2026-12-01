import { Check, Minus } from "lucide-react";

import {
  keepPress,
  swallowPress,
} from "../branch-split-button/branch-split-button.utilities";

import {
  keepKey,
  toBoxChecked,
  toBoxClassName,
  toBoxDisabled,
  toBoxLabel,
} from "./parent-box.utilities";

import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/** A parent row's box: its name, what it shows, and its toggle. */
export interface ParentBoxProperties {
  className?: string;
  /**
   * Whether the box cannot be pressed, as a parent that is no pick of its own; it still shows what lies beneath.
   */
  disabled?: boolean | undefined;
  /**
   * The parent's name, for the label.
   */
  name: string;
  onToggle: () => void;
  /**
   * Whether the box draws a round radio, for a list picking one row.
   */
  radio?: boolean | undefined;
  /**
   * Ticked, partly ticked (a dash) or empty.
   */
  state: "checked" | "empty" | "mixed";
}

// 🧩 Component

/**
 * Renders the box at the head of a parent row: its own pick, or only what lies beneath it when it is no pick; a press on it never opens or closes the row.
 */
export function ParentBox(
  properties: Readonly<ParentBoxProperties>,
): ReactNode {
  const {
    className = "contents",
    disabled,
    name,
    onToggle,
    radio,
    state,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const off = disabled === true;

  // 💪 Handlers
  const handleClick = (event: MouseEvent): void => {
    swallowPress(event);

    if (!off) {
      onToggle();
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="parent-box"
    >
      <button
        {...toBoxDisabled(off)}
        aria-checked={toBoxChecked(state)}
        aria-label={toBoxLabel(name)}
        className={toBoxClassName(state, {
          disabled: off,
          radio: radio === true,
        })}
        data-slot="parent-box"
        data-state={state}
        onClick={handleClick}
        onKeyDown={keepKey}
        onMouseDown={swallowPress}
        onMouseUp={keepPress}
        onPointerDown={keepPress}
        onPointerUp={keepPress}
        role="checkbox"
        type="button"
      >
        {state === "mixed" ? (
          <Minus
            aria-hidden="true"
            className="size-3"
            data-slot="parent-box-dash"
          />
        ) : null}
        {state === "checked" ? (
          <Check
            aria-hidden="true"
            className="size-3"
            data-slot="parent-box-tick"
          />
        ) : null}
      </button>
    </div>
  );
}
