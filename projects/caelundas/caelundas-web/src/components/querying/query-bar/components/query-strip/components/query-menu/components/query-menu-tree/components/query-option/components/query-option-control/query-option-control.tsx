import { StateBox } from "../../../../../../../../../../../../controls/state-box/state-box";

import type { QueryMenuRowControl } from "../../../../../../../../../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree.types";
import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/** The row's control and the name its box is announced by. */
export interface QueryOptionControlProperties {
  className?: string;
  /**
   * The box or radio and what pressing it does; nothing is drawn when absent.
   */
  control: QueryMenuRowControl | undefined;
  name: string;
}

// 🧩 Component

/**
 * Renders the box or radio dot at a row's head; a parent's box is a button that picks that tag alone.
 */
export function QueryOptionControl(
  properties: Readonly<QueryOptionControlProperties>,
): ReactNode {
  const {
    className = "flex shrink-0 items-center",
    control,
    name,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const handleClick = (event: MouseEvent): void => {
    event.stopPropagation();
    control?.onToggle?.();
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (control === undefined) {
    return null;
  }

  // 🎨 Markup
  if (control.onToggle === undefined) {
    return (
      <span
        className={className}
        data-testid="query-option-control"
      >
        <StateBox
          radio={control.isRadio}
          state={control.state}
        />
      </span>
    );
  }

  return (
    <button
      aria-checked={control.state === "checked"}
      aria-label={name}
      className={className}
      data-testid="query-option-control"
      onClick={handleClick}
      role={control.isRadio ? "radio" : "checkbox"}
      type="button"
    >
      <StateBox
        radio={control.isRadio}
        state={control.state}
      />
    </button>
  );
}
