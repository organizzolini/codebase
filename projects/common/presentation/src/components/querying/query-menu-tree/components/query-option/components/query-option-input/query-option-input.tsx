import { useEffect, useRef as useReference } from "react";

import { QueryOptionButtons } from "./components/query-option-buttons/query-option-buttons";
import { QueryOptionColor } from "./components/query-option-color/query-option-color";
import { QueryOptionSlider } from "./components/query-option-slider/query-option-slider";

import type { QueryMenuInput } from "../../../../query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The input a row draws, and how it is reached. */
export interface QueryOptionInputProperties {
  className?: string | undefined;
  /** Kept from use, as in a disabled row. */
  inert: boolean;
  input: QueryMenuInput;
  name: string;
  /** Whether Tab reaches it, as in the row with the tab stop. */
  tabbable: boolean;
}

// 🧩 Component

/**
 * Renders the slider, buttons or color picker a row holds.
 */
export function QueryOptionInput(
  properties: Readonly<QueryOptionInputProperties>,
): ReactNode {
  const {
    className = "flex w-fit max-w-full py-1",
    inert,
    input,
    name,
    tabbable,
  } = properties;

  // 🪝 Hooks
  const slot = useReference<HTMLDivElement>(null);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // The tree keeps one tab stop, so only that row's controls join the tab order.
  useEffect(() => {
    for (const control of slot.current?.querySelectorAll<HTMLElement>(
      "button, input",
    ) ?? []) {
      control.tabIndex = tabbable ? 0 : -1;
    }
  });

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={slot}
      className={className}
      data-slot="query-option-input"
      data-testid="query-option-input"
      inert={inert}
    >
      {input.kind === "buttons" ? <QueryOptionButtons input={input} /> : null}
      {input.kind === "color" ? (
        <QueryOptionColor
          input={input}
          name={name}
        />
      ) : null}
      {input.kind === "slider" ? (
        <QueryOptionSlider
          input={input}
          name={name}
        />
      ) : null}
    </div>
  );
}
