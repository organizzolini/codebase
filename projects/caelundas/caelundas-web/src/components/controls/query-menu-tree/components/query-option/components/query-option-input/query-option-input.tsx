import { QueryMenuOptionButtonGroup } from "../../../../../query-menu-option-button-group/query-menu-option-button-group";

import { QueryOptionColor } from "./components/query-option-color/query-option-color";
import { QueryOptionSlider } from "./components/query-option-slider/query-option-slider";

import type { QueryMenuInput } from "../../../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The input a row draws, and the name it is announced by. */
export interface QueryOptionInputProperties {
  className?: string;
  /**
   * The slider, buttons or picker; nothing is drawn when absent.
   */
  input: QueryMenuInput | undefined;
  name: string;
}

// 🧩 Component

/**
 * Renders the slider, button group or color picker a row holds beneath its name; the row leaves its presses alone.
 */
export function QueryOptionInput(
  properties: Readonly<QueryOptionInputProperties>,
): ReactNode {
  const { className, input, name } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (input === undefined) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-slot="query-option-input"
      data-testid="query-option-input"
    >
      {input.kind === "slider" ? (
        <QueryOptionSlider
          input={input}
          name={name}
        />
      ) : null}
      {input.kind === "color" ? (
        <QueryOptionColor
          input={input}
          name={name}
        />
      ) : null}
      {input.kind === "buttons" ? (
        <QueryMenuOptionButtonGroup
          label={input.label}
          onValueChange={input.onValueChange}
          options={input.options}
          value={input.value}
        />
      ) : null}
    </div>
  );
}
