import { useNodeMenu } from "../../../../../hooks/controls/use-node-menu/use-node-menu";
import { useQueryMenuBox } from "../../../../../hooks/query/use-query-menu-tree/hooks/use-query-menu-box/use-query-menu-box";
import { StateBox } from "../../../state-box/state-box";

import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/** A parent row's box: its name, what it shows, and its toggle. */
export interface ParentBoxProperties {
  className?: string;
  /**
   * Whether the box cannot be pressed, as a parent that is no pick of its own; it stays empty.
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
   * Ticked or empty: only whether the parent itself is picked.
   */
  state: "checked" | "empty";
}

// 🧩 Component

/**
 * Renders the box at a parent row's head: its own pick, grayed when none; pressing never opens the row.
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
  const { keepKey, toBoxClassName, toBoxDisabled, toBoxLabel } =
    useQueryMenuBox();
  const { keepPress, swallowPress } = useNodeMenu();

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
        aria-checked={state === "checked"}
        aria-label={toBoxLabel(name)}
        className={toBoxClassName({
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
        <StateBox
          radio={radio === true}
          state={state === "checked" ? "checked" : "unchecked"}
        />
      </button>
    </div>
  );
}
