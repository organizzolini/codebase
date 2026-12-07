import { Check, Minus } from "lucide-react";

import { useStateBox } from "../../../hooks/controls/use-state-box/use-state-box";

import type { BoxState } from "./state-box.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The state a box draws, and whether it is round. */
export interface StateBoxProperties {
  className?: string;
  /**
   * Draws a round radio, for a list picking one row.
   */
  radio?: boolean | undefined;
  /**
   * Checked is a tick, indeterminate a dash, unchecked empty.
   */
  state: BoxState;
}

// 🧩 Component

/**
 * Renders the one checkbox every list draws: a tick when all are picked, a dash when some are, empty when none.
 */
export function StateBox(properties: Readonly<StateBoxProperties>): ReactNode {
  const { className = "contents", radio = false, state } = properties;

  // 🪝 Hooks
  const { className: boxClassName } = useStateBox(state, radio);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="state-box"
    >
      <span
        aria-hidden="true"
        className={boxClassName}
        data-slot="state-box"
        data-state={state}
        data-testid="state-box-mark"
      >
        {state === "checked" ? <Check className="size-3" /> : null}
        {state === "indeterminate" ? <Minus className="size-3" /> : null}
      </span>
    </div>
  );
}
